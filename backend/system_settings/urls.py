from django.urls import path
from .views import AdminStorageDiagnosticsView, AdminSystemSettingsView

urlpatterns = [
    path('', AdminSystemSettingsView.as_view(), name='admin-system-settings'),
    path('storage/', AdminStorageDiagnosticsView.as_view(), name='admin-storage-diagnostics'),
]
