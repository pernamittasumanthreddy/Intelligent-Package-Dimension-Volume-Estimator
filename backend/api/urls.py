import cv2
import django
from django.db import connection
from django.urls import include, path
from rest_framework import permissions, views
from rest_framework.response import Response

from measurements.models import Measurement
from model_management.models import ModelVersion


class HealthCheckView(views.APIView):
    permission_classes = [permissions.AllowAny]

    def get(self, request):
        db_ok = True
        try:
            with connection.cursor() as cursor:
                cursor.execute('SELECT 1')
        except Exception:
            db_ok = False

        active_model = ModelVersion.objects.filter(status=ModelVersion.Status.ACTIVE).first()
        active_label = f'{active_model.model_name} v{active_model.version}' if active_model else 'PackVision CV v1.0'

        return Response({
            'status': 'ok' if db_ok else 'degraded',
            'service': 'PackVision AI API',
            'version': '1.2.0',
            'database': 'connected' if db_ok else 'unreachable',
            'opencv_version': cv2.__version__,
            'django_version': django.get_version(),
            'active_model': active_label,
            'total_measurements': Measurement.objects.count(),
        })


class ApiCatalogView(views.APIView):
    """Self-hosted REST API endpoint catalog (zero external CDN dependencies)."""

    permission_classes = [permissions.AllowAny]

    def get(self, request):
        return Response({
            'service': 'PackVision AI REST API',
            'version': '1.2.0',
            'auth': 'Bearer JWT (SimpleJWT with token rotation)',
            'endpoints': {
                'health': ['GET /api/health/', 'GET /api/catalog/'],
                'auth': [
                    'POST /api/auth/register/',
                    'POST /api/auth/login/',
                    'POST /api/auth/logout/',
                    'POST /api/auth/token/refresh/',
                    'GET/PATCH /api/auth/me/',
                    'POST /api/auth/change-password/',
                    'POST /api/auth/forgot-password/',
                ],
                'measurements': [
                    'POST /api/measurements/analyze/',
                    'GET /api/measurements/',
                    'GET/PATCH/DELETE /api/measurements/{id}/',
                    'POST /api/measurements/{id}/recalculate/',
                    'POST /api/measurements/{id}/save/',
                    'GET /api/measurements/export/csv/',
                    'GET /api/measurements/thresholds/',
                ],
                'admin': [
                    'GET /api/auth/admin/users/',
                    'POST /api/auth/admin/users/{id}/toggle-status/',
                    'GET /api/measurements/admin/all/',
                    'GET /api/measurements/admin/export/csv/',
                    'GET/POST /api/measurements/admin/rules/',
                    'GET/PATCH/DELETE /api/measurements/admin/rules/{id}/',
                    'GET/POST /api/models/',
                    'POST /api/models/{id}/toggle/',
                    'GET /api/analytics/admin/',
                ],
                'reports_and_analytics': [
                    'GET /api/reports/measurements/{id}/pdf/',
                    'GET /api/analytics/customer/',
                ],
            },
        })


urlpatterns = [
    path('health/', HealthCheckView.as_view(), name='api-health'),
    path('catalog/', ApiCatalogView.as_view(), name='api-catalog'),
    path('auth/', include('accounts.urls')),
    path('packages/', include('packages.urls')),
    path('measurements/', include('measurements.urls')),
    path('models/', include('model_management.urls')),
    path('analytics/', include('analytics.urls')),
    path('reports/', include('reports.urls')),
    path('notifications/', include('notifications.urls')),
    path('admin/settings/', include('system_settings.urls')),
]
