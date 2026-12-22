from django.urls import path
from .views import AdminAuditLogListView, AdminDashboardAnalyticsView, CustomerDashboardAnalyticsView

urlpatterns = [
    path('customer/', CustomerDashboardAnalyticsView.as_view(), name='analytics-customer'),
    path('admin/', AdminDashboardAnalyticsView.as_view(), name='analytics-admin'),
    path('admin/audit-logs/', AdminAuditLogListView.as_view(), name='analytics-admin-audit-logs'),
]
