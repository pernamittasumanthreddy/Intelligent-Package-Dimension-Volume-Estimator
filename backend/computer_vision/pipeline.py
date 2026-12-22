"""End-to-end 7-step PackVision AI package dimension & volume analysis pipeline."""
from dataclasses import dataclass, asdict, field
from typing import Optional, List, Dict, Any
import time
import numpy as np

from .preprocessing import preprocess_image, ImageQualityReport
from .segmentation import segment_foreground
from .detection import detect_package_candidates, DetectedObject
from .calibration import (
    detect_reference_card,
    calibrate_from_manual_dimension,
    CalibrationResult,
    STANDARD_CARD_WIDTH_CM,
    STANDARD_CARD_HEIGHT_CM,
)
from .dimension_estimation import estimate_dimensions, DimensionEstimate
from .volume_calculation import calculate_volume, VolumeMetrics
from .classification import classify_shipping_category, classify_package_type, ShippingClassification
from .visualization import render_annotated_image


@dataclass
class AnalysisConfig:
    reference_mode: str = 'auto'  # 'auto' | 'card' | 'manual'
    known_dimension_value: Optional[float] = None
    known_dimension_unit: str = 'cm'
    known_dimension_axis: str = 'length'  # 'length' | 'width'
    known_height_value: Optional[float] = None
    known_height_unit: str = 'cm'
    card_width_cm: float = STANDARD_CARD_WIDTH_CM
    card_height_cm: float = STANDARD_CARD_HEIGHT_CM
    user_weight_kg: Optional[float] = None
    content_density_key: Optional[str] = None
    shipping_thresholds: Optional[List[Dict[str, Any]]] = None
    model_artifact_path: Optional[str] = None
    annotated_output_path: Optional[str] = None


@dataclass
class AnalysisOutput:
    status: str  # 'completed' | 'needs_calibration' | 'unclear_image' | 'no_package_detected'
    message: str
    quality: Dict[str, Any]
    calibration: Dict[str, Any]
    dimensions: Optional[Dict[str, Any]]
    volume: Optional[Dict[str, Any]]
    shipping: Optional[Dict[str, Any]]
    detected_shape: str
    detected_package_type: str
    package_type_confidence: float
    confidence_score: float
    orientation_deg: Optional[float]
    bounding_box_px: Optional[List[int]]
    processing_time_ms: int
    guidance: List[str] = field(default_factory=list)
    pipeline_steps: List[Dict[str, Any]] = field(default_factory=list)

    def to_dict(self) -> Dict[str, Any]:
        return asdict(self)


def _detect_side_view_object(side_image_path: str) -> Optional[DetectedObject]:
    try:
        side_prep = preprocess_image(side_image_path)
        if not side_prep.quality.is_acceptable:
            return None
        side_seg = segment_foreground(side_prep.enhanced_bgr, side_prep.gray)
        side_card = detect_reference_card(side_prep.resized_bgr)
        excluded = [side_card.reference_bbox] if (side_card and side_card.reference_bbox) else None
        candidates = detect_package_candidates(side_seg.foreground_mask, side_seg.edge_mask, excluded_boxes=excluded)
        return candidates[0] if candidates else None
    except Exception:
        return None


def analyze_package_images(
    primary_image_path: str,
    side_image_paths: Optional[List[str]] = None,
    config: Optional[AnalysisConfig] = None,
) -> AnalysisOutput:
    """Run the full 7-step computer vision measurement pipeline."""
    t0 = time.perf_counter()
    cfg = config or AnalysisConfig()
    steps: List[Dict[str, Any]] = []
    guidance: List[str] = []

    # STEP 1 & 2: Image Loading, Quality Check, Preprocessing
    prep = preprocess_image(primary_image_path)
    quality: ImageQualityReport = prep.quality
    steps.append({'step': 1, 'name': 'Image Quality Validation', 'status': 'ok' if quality.is_acceptable else 'warning', 'score': quality.quality_score})
    steps.append({'step': 2, 'name': 'Preprocessing & CLAHE Enhancement', 'status': 'ok', 'resolution': f'{prep.resized_bgr.shape[1]}x{prep.resized_bgr.shape[0]}'})

    if not quality.is_acceptable:
        elapsed = int((time.perf_counter() - t0) * 1000)
        guidance.extend(quality.issues or ['Capture a sharper, well-lit image against a contrasting surface.'])
        return AnalysisOutput(
            status='unclear_image',
            message='Uploaded image quality is insufficient for reliable package detection.',
            quality=quality.to_dict(),
            calibration=CalibrationResult(False, 'uncalibrated', None, None, None, 'None', 0.0, 'Skipped due to image quality.').to_dict(),
            dimensions=None,
            volume=None,
            shipping=None,
            detected_shape='Unknown',
            detected_package_type='Unknown',
            package_type_confidence=0.0,
            confidence_score=0.0,
            orientation_deg=None,
            bounding_box_px=None,
            processing_time_ms=elapsed,
            guidance=guidance,
            pipeline_steps=steps,
        )

    # Attempt reference card detection first (so we can exclude it from package contour search)
    card_cal: Optional[CalibrationResult] = None
    if cfg.reference_mode in ('auto', 'card'):
        card_cal = detect_reference_card(
            prep.resized_bgr,
            expected_width_cm=cfg.card_width_cm,
            expected_height_cm=cfg.card_height_cm,
        )

    # STEP 3: Segmentation & Package Detection
    seg = segment_foreground(prep.enhanced_bgr, prep.gray)
    excluded = [card_cal.reference_bbox] if (card_cal and card_cal.reference_bbox) else None
    candidates = detect_package_candidates(seg.foreground_mask, seg.edge_mask, excluded_boxes=excluded)

    if not candidates:
        elapsed = int((time.perf_counter() - t0) * 1000)
        steps.append({'step': 3, 'name': 'Package Boundary Detection', 'status': 'failed'})
        empty_cal = CalibrationResult(False, 'uncalibrated', None, None, None, 'None', 0.0, 'No package contour detected.')
        render_annotated_image(prep.resized_bgr, None, empty_cal, None, seg.edge_mask, cfg.annotated_output_path)
        return AnalysisOutput(
            status='no_package_detected',
            message='No clear package boundary was detected. Place the package on a contrasting, clutter-free background.',
            quality=quality.to_dict(),
            calibration=empty_cal.to_dict(),
            dimensions=None,
            volume=None,
            shipping=None,
            detected_shape='Unknown',
            detected_package_type='Unknown',
            package_type_confidence=0.0,
            confidence_score=0.0,
            orientation_deg=None,
            bounding_box_px=None,
            processing_time_ms=elapsed,
            guidance=[
                'Ensure the entire package fits inside the frame with margin on all sides.',
                'Use a plain background that contrasts sharply with the box.',
            ],
            pipeline_steps=steps,
        )

    primary = candidates[0]
    steps.append({
        'step': 3,
        'name': 'Package Boundary Detection',
        'status': 'ok',
        'shape': primary.detected_shape,
        'coverage': round(primary.area_ratio * 100, 1),
    })

    # Package type classification (runs even if uncalibrated!)
    type_pred = classify_package_type(prep.resized_bgr, primary, model_artifact_path=cfg.model_artifact_path)

    # Resolve calibration strategy (NEVER invent real-world cm without calibration!)
    calibration: Optional[CalibrationResult] = None
    if cfg.reference_mode == 'manual' and cfg.known_dimension_value and cfg.known_dimension_value > 0:
        calibration = calibrate_from_manual_dimension(
            primary.major_px, primary.minor_px,
            cfg.known_dimension_value, cfg.known_dimension_unit, cfg.known_dimension_axis,
        )
    elif card_cal is not None:
        calibration = card_cal
    elif cfg.known_dimension_value and cfg.known_dimension_value > 0:
        calibration = calibrate_from_manual_dimension(
            primary.major_px, primary.minor_px,
            cfg.known_dimension_value, cfg.known_dimension_unit, cfg.known_dimension_axis,
        )
    else:
        calibration = CalibrationResult(
            is_calibrated=False,
            method='uncalibrated',
            px_per_cm=None,
            reference_bbox=None,
            reference_box_points=None,
            reference_label='No scale reference detected',
            calibration_confidence=0.0,
            notes='Single ordinary images cannot determine real-world centimetres without a reference card or known dimension.',
        )

    if not calibration.is_calibrated:
        elapsed = int((time.perf_counter() - t0) * 1000)
        steps.append({'step': 4, 'name': 'Dimension Estimation', 'status': 'needs_calibration'})
        render_annotated_image(prep.resized_bgr, primary, calibration, None, seg.edge_mask, cfg.annotated_output_path)
        return AnalysisOutput(
            status='needs_calibration',
            message='Package detected, but real-world scale calibration is required before reporting dimensions.',
            quality=quality.to_dict(),
            calibration=calibration.to_dict(),
            dimensions=None,
            volume=None,
            shipping=None,
            detected_shape=primary.detected_shape,
            detected_package_type=type_pred['package_type'],
            package_type_confidence=type_pred['confidence'],
            confidence_score=round(float(min(0.42, primary.detection_confidence * 0.45)), 3),
            orientation_deg=primary.orientation_deg,
            bounding_box_px=list(primary.bbox),
            processing_time_ms=elapsed,
            guidance=[
                'Enter one known reference dimension (e.g. package length or width in cm/in).',
                'Or retake the photo with a standard ID/credit card or PackVision calibration card flat beside the box.',
            ],
            pipeline_steps=steps,
        )

    # Check for secondary side view for multi-view height fusion
    side_obj = None
    if side_image_paths:
        for sp in side_image_paths:
            detected_side = _detect_side_view_object(sp)
            if detected_side is not None:
                side_obj = detected_side
                break

    # STEP 4: Dimension Estimation
    dims: DimensionEstimate = estimate_dimensions(
        prep.resized_bgr,
        primary,
        calibration,
        side_view_obj=side_obj,
        known_height_value=cfg.known_height_value,
        known_height_unit=cfg.known_height_unit,
    )
    steps.append({'step': 4, 'name': 'Dimension Estimation', 'status': 'ok', 'method': calibration.method, 'height_source': dims.height_source})

    # STEP 5: Volume Calculation
    volume: VolumeMetrics = calculate_volume(
        dims.length_cm,
        dims.width_cm,
        dims.height_cm,
        user_weight_kg=cfg.user_weight_kg,
        content_density_key=cfg.content_density_key,
    )
    steps.append({'step': 5, 'name': 'Volume Calculation', 'status': 'ok', 'volume_litres': volume.volume_litres})

    # STEP 6: Shipping Classification
    shipping: ShippingClassification = classify_shipping_category(
        dims.length_cm,
        dims.width_cm,
        dims.height_cm,
        volume.volume_litres,
        thresholds=cfg.shipping_thresholds,
    )
    steps.append({'step': 6, 'name': 'Shipping Classification', 'status': 'ok', 'category': shipping.category})

    # STEP 7: Annotated visualization & composite confidence score
    render_annotated_image(prep.resized_bgr, primary, calibration, dims, seg.edge_mask, cfg.annotated_output_path)

    height_bonus = 0.08 if dims.height_source in ('user_provided', 'multi_view_measured') else -0.05
    overall_conf = float(np.clip(
        0.30 * quality.quality_score
        + 0.30 * primary.detection_confidence
        + 0.32 * calibration.calibration_confidence
        + height_bonus,
        0.35,
        0.96,
    ))

    if dims.height_source not in ('user_provided', 'multi_view_measured'):
        guidance.append('Add a side-view photo or enter known height to improve height and volume accuracy.')
    if quality.is_blurry:
        guidance.extend(quality.issues)

    elapsed = int((time.perf_counter() - t0) * 1000)
    steps.append({'step': 7, 'name': 'Results & Visualization', 'status': 'ok', 'elapsed_ms': elapsed})

    return AnalysisOutput(
        status='completed',
        message='Package dimensions and volume estimated successfully.',
        quality=quality.to_dict(),
        calibration=calibration.to_dict(),
        dimensions=dims.to_dict(),
        volume=volume.to_dict(),
        shipping=shipping.to_dict(),
        detected_shape=primary.detected_shape,
        detected_package_type=type_pred['package_type'],
        package_type_confidence=type_pred['confidence'],
        confidence_score=round(overall_conf, 3),
        orientation_deg=primary.orientation_deg,
        bounding_box_px=list(primary.bbox),
        processing_time_ms=elapsed,
        guidance=guidance,
        pipeline_steps=steps,
    )
