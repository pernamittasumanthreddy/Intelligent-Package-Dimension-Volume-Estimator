import os
from django.conf import settings
from rest_framework import status, views
from rest_framework.response import Response

from accounts.permissions import IsAdminRole
from analytics.models import record_audit_event
from .models import SystemSetting


DEFAULT_SETTINGS = [
    ('default_volumetric_divisor', '5000', 'Default IATA dimensional weight divisor (cm3/kg).'),
    ('max_upload_size_mb', str(getattr(settings, 'MAX_UPLOAD_SIZE_BYTES', 12 * 1024 * 1024) // (1024 * 1024)), 'Maximum allowed uploaded image size in megabytes.'),
    ('retention_days', '365', 'Recommended retention window for uploaded parcel photographs.'),
    ('announcement_banner', '', 'Optional banner notice displayed to warehouse operators.'),
]


def _ensure_defaults():
    for k, v, desc in DEFAULT_SETTINGS:
        SystemSetting.objects.get_or_create(key=k, defaults={'value': v, 'description': desc})


def _dir_stats(path: str) -> dict:
    total_bytes = 0
    file_count = 0
    if os.path.exists(path):
        for root, _, files in os.walk(path):
            for f in files:
                fp = os.path.join(root, f)
                try:
                    total_bytes += os.path.getsize(fp)
                    file_count += 1
                except OSError:
                    pass
    return {'files': file_count, 'bytes': total_bytes, 'mb': round(total_bytes / (1024 * 1024), 2)}


class AdminSystemSettingsView(views.APIView):
    permission_classes = [IsAdminRole]

    def get(self, request):
        _ensure_defaults()
        items = [
            {
                'key': s.key,
                'value': s.value,
                'description': s.description,
                'updated_at': s.updated_at.isoformat(),
            }
            for s in SystemSetting.objects.all()
        ]
        return Response({'results': items}, status=status.HTTP_200_OK)

    def patch(self, request):
        _ensure_defaults()
        key = str(request.data.get('key', '')).strip()
        value = str(request.data.get('value', ''))
        if not key:
            return Response({'detail': 'Setting key is required.'}, status=status.HTTP_400_BAD_REQUEST)
        setting, _ = SystemSetting.objects.get_or_create(key=key)
        setting.value = value
        setting.save(update_fields=['value', 'updated_at'])
        record_audit_event(request.user, 'system_setting_updated', 'SystemSetting', setting.id, f'Updated {key} = "{value[:60]}".')
        return Response({
            'key': setting.key,
            'value': setting.value,
            'description': setting.description,
            'updated_at': setting.updated_at.isoformat(),
        }, status=status.HTTP_200_OK)


class AdminStorageDiagnosticsView(views.APIView):
    permission_classes = [IsAdminRole]

    def get(self, request):
        media_stats = _dir_stats(str(settings.MEDIA_ROOT))
        sample_stats = _dir_stats(str(settings.SAMPLE_MEDIA_DIR))
        db_engine = settings.DATABASES['default']['ENGINE'].split('.')[-1]
        return Response({
            'media_storage': media_stats,
            'sample_media_storage': sample_stats,
            'database_engine': db_engine,
            'debug_mode': bool(settings.DEBUG),
            'max_upload_mb': settings.MAX_UPLOAD_SIZE_BYTES // (1024 * 1024),
        }, status=status.HTTP_200_OK)
