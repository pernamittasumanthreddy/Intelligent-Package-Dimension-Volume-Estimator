"""Service layer connecting Django models to the modular Computer Vision engine."""
import os
import tempfile
from django.conf import settings
from django.core.files import File

from computer_vision import AnalysisConfig, analyze_package_images
from model_management.models import ModelVersion
from notifications.models import notify_user
from .models import Measurement, ShippingRule


def get_active_shipping_thresholds() -> list[dict]:
    """Return DB-backed shipping rules (seeding defaults including Oversized on access)."""
    defaults = getattr(settings, 'SHIPPING_THRESHOLDS', [])
    for idx, item in enumerate(defaults):
        ShippingRule.objects.get_or_create(
            category=item['category'],
            defaults={
                'sort_order': idx + 1,
                'max_length_cm': item['max_length_cm'],
                'max_volume_litres': item['max_volume_litres'],
                'max_length_plus_girth_cm': item['max_length_plus_girth_cm'],
                'dimensional_size': item['dimensional_size'],
                'suggested_packaging_class': item['suggested_packaging_class'],
                'description': item.get('description', ''),
                'base_rate': round(4.0 + idx * 4.5, 2),
                'per_kg_rate': round(1.8 + idx * 0.6, 2),
                'handling_fee': round(idx * 2.0, 2),
            },
        )
    rules = list(ShippingRule.objects.all())
    return [r.to_threshold_dict() for r in rules] if rules else defaults


def _get_active_model():
    active = ModelVersion.objects.filter(status=ModelVersion.Status.ACTIVE).first()
    if active:
        artifact = active.artifact_file.path if (active.artifact_file and os.path.exists(active.artifact_file.path)) else None
        return f'{active.model_name} v{active.version}', artifact
    return 'PackVision CV v1.0', None


def _safe_float(val):
    if val in (None, '', 'null', 'undefined'):
        return None
    try:
        num = float(val)
        return num if num > 0 else None
    except (TypeError, ValueError):
        return None


def run_measurement_analysis(measurement: Measurement, inputs: dict | None = None) -> Measurement:
    """Execute the 7-step CV pipeline on measurement.package and persist results to DB."""
    cfg_inputs = inputs if inputs is not None else (measurement.calibration_inputs or {})
    package = measurement.package

    model_label, artifact_path = _get_active_model()
    measurement.processing_status = Measurement.ProcessingStatus.PROCESSING
    measurement.model_version_label = model_label
    measurement.calibration_inputs = cfg_inputs
    measurement.save(update_fields=['processing_status', 'model_version_label', 'calibration_inputs'])

    side_paths = [
        v.image.path for v in package.additional_views.all()
        if v.image and os.path.exists(v.image.path)
    ]

    with tempfile.NamedTemporaryFile(suffix='.jpg', delete=False) as tmp:
        annotated_tmp_path = tmp.name

    try:
        config = AnalysisConfig(
            reference_mode=cfg_inputs.get('reference_mode', 'auto') or 'auto',
            known_dimension_value=_safe_float(cfg_inputs.get('known_dimension_value')),
            known_dimension_unit=cfg_inputs.get('known_dimension_unit', 'cm') or 'cm',
            known_dimension_axis=cfg_inputs.get('known_dimension_axis', 'length') or 'length',
            known_height_value=_safe_float(cfg_inputs.get('known_height_value')),
            known_height_unit=cfg_inputs.get('known_height_unit', 'cm') or 'cm',
            card_width_cm=_safe_float(cfg_inputs.get('card_width_cm')) or 8.56,
            card_height_cm=_safe_float(cfg_inputs.get('card_height_cm')) or 5.398,
            user_weight_kg=_safe_float(cfg_inputs.get('user_weight_kg')),
            content_density_key=cfg_inputs.get('content_density_key') or None,
            shipping_thresholds=get_active_shipping_thresholds(),
            model_artifact_path=artifact_path,
            annotated_output_path=annotated_tmp_path,
        )

        result = analyze_package_images(
            primary_image_path=package.package_image.path,
            side_image_paths=side_paths,
            config=config,
        )

        # Persist annotated output image if rendered
        if os.path.exists(annotated_tmp_path) and os.path.getsize(annotated_tmp_path) > 0:
            if measurement.annotated_image:
                measurement.annotated_image.delete(save=False)
            with open(annotated_tmp_path, 'rb') as fh:
                measurement.annotated_image.save(
                    f'{package.package_code.lower()}_annotated.jpg', File(fh), save=False
                )

        # Update package shape & inferred type
        package.package_shape = result.detected_shape
        if not package.package_type or package.package_type in ('Auto Detect', 'auto', ''):
            package.package_type = result.detected_package_type
        package.save(update_fields=['package_shape', 'package_type', 'updated_at'])

        # Map analysis output to Measurement record
        measurement.processing_status = result.status
        measurement.status_message = result.message
        measurement.processing_time_ms = result.processing_time_ms
        measurement.confidence_score = result.confidence_score
        measurement.orientation_deg = result.orientation_deg
        measurement.detected_shape = result.detected_shape
        measurement.detected_package_type = result.detected_package_type
        measurement.package_type_confidence = result.package_type_confidence

        cal = result.calibration or {}
        measurement.calibration_method = cal.get('method', 'uncalibrated')
        measurement.calibration_label = cal.get('reference_label', '')
        measurement.px_per_cm = cal.get('px_per_cm')

        if result.dimensions:
            measurement.length_cm = result.dimensions['length_cm']
            measurement.width_cm = result.dimensions['width_cm']
            measurement.height_cm = result.dimensions['height_cm']
            measurement.height_source = result.dimensions['height_source']
            measurement.uncertainty_pct = result.dimensions['uncertainty_pct']
        else:
            measurement.length_cm = None
            measurement.width_cm = None
            measurement.height_cm = None
            measurement.height_source = ''
            measurement.uncertainty_pct = None

        if result.volume:
            measurement.volume_cm3 = result.volume['volume_cm3']
            measurement.volume_litres = result.volume['volume_litres']
            measurement.girth_cm = result.volume['girth_cm']
            measurement.length_plus_girth_cm = result.volume['length_plus_girth_cm']
            measurement.dim_weight_kg = result.volume['dim_weight_kg']
            measurement.weight_category = result.volume['weight_category'] or ''
            measurement.weight_basis = result.volume['weight_basis'] or ''
            measurement.user_weight_kg = _safe_float(cfg_inputs.get('user_weight_kg'))
        else:
            measurement.volume_cm3 = None
            measurement.volume_litres = None
            measurement.girth_cm = None
            measurement.length_plus_girth_cm = None
            measurement.dim_weight_kg = None
            measurement.weight_category = ''
            measurement.weight_basis = ''

        if result.shipping:
            measurement.shipping_category = result.shipping['category']
            measurement.dimensional_size = result.shipping['dimensional_size']
            measurement.suggested_packaging_class = result.shipping['suggested_packaging_class']
        else:
            measurement.shipping_category = ''
            measurement.dimensional_size = ''
            measurement.suggested_packaging_class = ''

        measurement.analysis_metadata = {
            'quality': result.quality,
            'calibration': result.calibration,
            'dimensions': result.dimensions,
            'volume': result.volume,
            'shipping': result.shipping,
            'bounding_box_px': result.bounding_box_px,
            'guidance': result.guidance,
            'pipeline_steps': result.pipeline_steps,
        }
        measurement.save()
        if result.status == 'completed':
            notify_user(
                package.user,
                f'Measurement Ready: {package.package_code}',
                f'{package.package_name} measured at {measurement.length_cm:.1f} × {measurement.width_cm:.1f} × {measurement.height_cm:.1f} cm ({measurement.volume_litres:.2f} L).',
                level='success',
                link_path=f'/measurements/{measurement.id}',
            )
        elif result.status == 'needs_calibration':
            notify_user(
                package.user,
                f'Calibration Needed: {package.package_code}',
                'Package detected, but a reference card or known dimension is required before reporting dimensions.',
                level='warning',
                link_path=f'/measurements/{measurement.id}',
            )
        return measurement
    except Exception as exc:
        measurement.processing_status = Measurement.ProcessingStatus.FAILED
        measurement.status_message = f'Analysis failed: {exc}'
        measurement.save(update_fields=['processing_status', 'status_message', 'updated_at'])
        return measurement
    finally:
        if os.path.exists(annotated_tmp_path):
            try:
                os.remove(annotated_tmp_path)
            except OSError:
                pass
