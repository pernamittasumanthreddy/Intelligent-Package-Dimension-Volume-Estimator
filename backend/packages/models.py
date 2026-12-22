import uuid
from django.conf import settings
from django.db import models


def generate_package_code() -> str:
    return f'PKG-{uuid.uuid4().hex[:8].upper()}'


def package_image_upload_path(instance, filename: str) -> str:
    ext = (filename.rsplit('.', 1)[-1] if '.' in filename else 'jpg').lower()
    return f'packages/{instance.user_id}/{uuid.uuid4().hex}.{ext}'


def package_view_upload_path(instance, filename: str) -> str:
    ext = (filename.rsplit('.', 1)[-1] if '.' in filename else 'jpg').lower()
    return f'packages/{instance.package.user_id}/views/{uuid.uuid4().hex}.{ext}'


class Package(models.Model):
    user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='packages')
    package_code = models.CharField(max_length=24, unique=True, default=generate_package_code, db_index=True)
    package_name = models.CharField(max_length=160, default='Untitled Package')
    package_image = models.ImageField(upload_to=package_image_upload_path)
    package_type = models.CharField(max_length=64, default='Auto Detect')
    package_shape = models.CharField(max_length=64, default='Unknown')
    notes = models.TextField(blank=True, default='')
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ['-created_at']

    def __str__(self) -> str:
        return f'{self.package_code} — {self.package_name}'


class PackageImage(models.Model):
    VIEW_CHOICES = [
        ('top', 'Top View'),
        ('front', 'Front View'),
        ('side', 'Side View'),
        ('angle', 'Three-Quarter Angle'),
    ]

    package = models.ForeignKey(Package, on_delete=models.CASCADE, related_name='additional_views')
    image = models.ImageField(upload_to=package_view_upload_path)
    view_type = models.CharField(max_length=16, choices=VIEW_CHOICES, default='side')
    uploaded_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['uploaded_at']
