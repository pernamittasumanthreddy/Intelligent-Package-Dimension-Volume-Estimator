from django.urls import path
from .views import (
    AdminMeasurementExportCSVView,
    AdminMeasurementListView,
    AdminShippingRuleDetailView,
    AdminShippingRuleListCreateView,
    AnalyzePackageView,
    IndicativeShippingCostView,
    MeasurementDetailView,
    MeasurementExportCSVView,
    MeasurementExportJSONView,
    MeasurementListView,
    MeasurementRecalculateView,
    MeasurementSaveToggleView,
    ShippingThresholdsView,
)

urlpatterns = [
    path('analyze/', AnalyzePackageView.as_view(), name='measurement-analyze'),
    path('thresholds/', ShippingThresholdsView.as_view(), name='shipping-thresholds'),
    path('estimate-cost/', IndicativeShippingCostView.as_view(), name='shipping-estimate-cost'),
    path('admin/rules/', AdminShippingRuleListCreateView.as_view(), name='admin-shipping-rules'),
    path('admin/rules/<int:pk>/', AdminShippingRuleDetailView.as_view(), name='admin-shipping-rule-detail'),
    path('export/csv/', MeasurementExportCSVView.as_view(), name='measurement-export-csv'),
    path('export/json/', MeasurementExportJSONView.as_view(), name='measurement-export-json'),
    path('admin/export/csv/', AdminMeasurementExportCSVView.as_view(), name='admin-measurement-export-csv'),
    path('', MeasurementListView.as_view(), name='measurement-list'),
    path('admin/all/', AdminMeasurementListView.as_view(), name='admin-measurement-list'),
    path('<int:pk>/', MeasurementDetailView.as_view(), name='measurement-detail'),
    path('<int:pk>/recalculate/', MeasurementRecalculateView.as_view(), name='measurement-recalculate'),
    path('<int:pk>/save/', MeasurementSaveToggleView.as_view(), name='measurement-save'),
]
