from django.urls import include, path
from rest_framework import permissions, views
from rest_framework.response import Response


class HealthCheckView(views.APIView):
    permission_classes = [permissions.AllowAny]

    def get(self, request):
        return Response({'status': 'ok', 'service': 'PackVision AI API', 'version': '1.0.0'})


urlpatterns = [
    path('health/', HealthCheckView.as_view(), name='api-health'),
    path('auth/', include('accounts.urls')),
    path('packages/', include('packages.urls')),
    path('measurements/', include('measurements.urls')),
    path('models/', include('model_management.urls')),
    path('analytics/', include('analytics.urls')),
    path('reports/', include('reports.urls')),
]
