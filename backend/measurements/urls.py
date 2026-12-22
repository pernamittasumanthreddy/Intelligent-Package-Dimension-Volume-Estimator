from django.urls import path
from .views import (
    AdminMeasurementExportCSVView,
    AdminMeasurementListView,
    AnalyzePackageView,
    MeasurementDetailView,
    MeasurementExportCSVView,
    MeasurementListView,
    MeasurementRecalculateView,
    MeasurementSaveToggleView,
    ShippingThresholdsView,
)

urlpatterns = [
    path('analyze/', AnalyzePackageView.as_view(), name='measurement-analyze'),
    path('thresholds/', ShippingThresholdsView.as_view(), name='shipping-thresholds'),
    path('export/csv/', MeasurementExportCSVView.as_view(), name='measurement-export-csv'),
    path('admin/export/csv/', AdminMeasurementExportCSVView.as_view(), name='admin-measurement-export-csv'),
    path('', MeasurementListView.as_view(), name='measurement-list'),
    path('admin/all/', AdminMeasurementListView.as_view(), name='admin-measurement-list'),
    path('<int:pk>/', MeasurementDetailView.as_view(), name='measurement-detail'),
    path('<int:pk>/recalculate/', MeasurementRecalculateView.as_view(), name='measurement-recalculate'),
    path('<int:pk>/save/', MeasurementSaveToggleView.as_view(), name='measurement-save'),
]
