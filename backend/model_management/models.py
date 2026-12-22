from django.conf import settings
from django.db import models


class ModelVersion(models.Model):
    class Status(models.TextChoices):
        ACTIVE = 'active', 'Active'
        INACTIVE = 'inactive', 'Inactive'
        STAGING = 'staging', 'Staging'

    model_name = models.CharField(max_length=120)
    version = models.CharField(max_length=40, unique=True)
    architecture = models.CharField(max_length=120, default='OpenCV + RandomForest Descriptor Engine')
    description = models.TextField(blank=True, default='')
    artifact_file = models.FileField(upload_to='models/', null=True, blank=True)
    accuracy_metrics = models.JSONField(default=dict, blank=True)
    status = models.CharField(max_length=20, choices=Status.choices, default=Status.INACTIVE)
    uploaded_by = models.ForeignKey(
        settings.AUTH_USER_MODEL, on_delete=models.SET_NULL, null=True, blank=True, related_name='uploaded_models'
    )
    uploaded_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['-uploaded_at']

    def __str__(self) -> str:
        return f'{self.model_name} v{self.version} ({self.status})'
