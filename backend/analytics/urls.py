from django.urls import path
from .views import AdminDashboardAnalyticsView, CustomerDashboardAnalyticsView

urlpatterns = [
    path('customer/', CustomerDashboardAnalyticsView.as_view(), name='analytics-customer'),
    path('admin/', AdminDashboardAnalyticsView.as_view(), name='analytics-admin'),
]
