import uuid
from django.db import models
from packages.models import Package


def annotated_upload_path(instance, filename: str) -> str:
    ext = (filename.rsplit('.', 1)[-1] if '.' in filename else 'jpg').lower()
    return f'annotated/{instance.package.user_id}/{uuid.uuid4().hex}.{ext}'


class Measurement(models.Model):
    class ProcessingStatus(models.TextChoices):
        PENDING = 'pending', 'Pending'
        PROCESSING = 'processing', 'Processing'
        COMPLETED = 'completed', 'Completed'
        NEEDS_CALIBRATION = 'needs_calibration', 'Needs Calibration'
        UNCLEAR_IMAGE = 'unclear_image', 'Unclear Image'
        NO_PACKAGE_DETECTED = 'no_package_detected', 'No Package Detected'
        FAILED = 'failed', 'Failed'

    package = models.ForeignKey(Package, on_delete=models.CASCADE, related_name='measurements')
    length_cm = models.FloatField(null=True, blank=True)
    width_cm = models.FloatField(null=True, blank=True)
    height_cm = models.FloatField(null=True, blank=True)
    volume_cm3 = models.FloatField(null=True, blank=True)
    volume_litres = models.FloatField(null=True, blank=True)
    girth_cm = models.FloatField(null=True, blank=True)
    length_plus_girth_cm = models.FloatField(null=True, blank=True)
    dim_weight_kg = models.FloatField(null=True, blank=True)
    user_weight_kg = models.FloatField(null=True, blank=True)
    weight_category = models.CharField(max_length=64, blank=True, default='')
    weight_basis = models.TextField(blank=True, default='')

    shipping_category = models.CharField(max_length=40, blank=True, default='', db_index=True)
    dimensional_size = models.CharField(max_length=64, blank=True, default='')
    suggested_packaging_class = models.CharField(max_length=120, blank=True, default='')

    confidence_score = models.FloatField(default=0.0)
    calibration_method = models.CharField(max_length=64, default='uncalibrated')
    calibration_label = models.CharField(max_length=160, blank=True, default='')
    px_per_cm = models.FloatField(null=True, blank=True)
    height_source = models.CharField(max_length=64, blank=True, default='')
    uncertainty_pct = models.FloatField(null=True, blank=True)
    orientation_deg = models.FloatField(null=True, blank=True)

    detected_package_type = models.CharField(max_length=80, blank=True, default='')
    package_type_confidence = models.FloatField(default=0.0)
    detected_shape = models.CharField(max_length=80, blank=True, default='')

    annotated_image = models.ImageField(upload_to=annotated_upload_path, null=True, blank=True)
    processing_status = models.CharField(
        max_length=32,
        choices=ProcessingStatus.choices,
        default=ProcessingStatus.PENDING,
        db_index=True,
    )
    status_message = models.TextField(blank=True, default='')
    processing_time_ms = models.PositiveIntegerField(default=0)
    model_version_label = models.CharField(max_length=64, default='packvision-cv-1.0')
    is_saved = models.BooleanField(default=True)

    # Structured CV metadata (quality report, pipeline steps, guidance, calibration notes)
    analysis_metadata = models.JSONField(default=dict, blank=True)
    # Persist inputs so user can recalculate with updated calibration without re-uploading
    calibration_inputs = models.JSONField(default=dict, blank=True)

    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ['-created_at']

    def __str__(self) -> str:
        return f'{self.package.package_code} ({self.processing_status})'


class ShippingRule(models.Model):
    """Database-backed configurable shipping category classification threshold."""

    category = models.CharField(max_length=40, unique=True)
    sort_order = models.PositiveSmallIntegerField(default=0)
    max_length_cm = models.FloatField()
    max_volume_litres = models.FloatField()
    max_length_plus_girth_cm = models.FloatField()
    dimensional_size = models.CharField(max_length=64)
    suggested_packaging_class = models.CharField(max_length=120)
    description = models.TextField(blank=True, default='')
    # Admin-configured indicative rate fields (never live courier quotes)
    volumetric_divisor = models.FloatField(default=5000.0)
    base_rate = models.FloatField(default=5.0)
    per_kg_rate = models.FloatField(default=2.2)
    handling_fee = models.FloatField(default=0.0)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ['sort_order', 'max_volume_litres']

    def __str__(self) -> str:
        return f'{self.category} (≤ {self.max_volume_litres} L)'

    def to_threshold_dict(self) -> dict:
        return {
            'id': self.id,
            'category': self.category,
            'sort_order': self.sort_order,
            'max_length_cm': self.max_length_cm,
            'max_volume_litres': self.max_volume_litres,
            'max_length_plus_girth_cm': self.max_length_plus_girth_cm,
            'dimensional_size': self.dimensional_size,
            'suggested_packaging_class': self.suggested_packaging_class,
            'description': self.description,
            'volumetric_divisor': self.volumetric_divisor,
            'base_rate': self.base_rate,
            'per_kg_rate': self.per_kg_rate,
            'handling_fee': self.handling_fee,
        }
