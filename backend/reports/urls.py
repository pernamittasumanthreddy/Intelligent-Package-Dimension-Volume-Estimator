from django.urls import path
from .views import CalibrationCardPDFView, MeasurementPDFReportView

urlpatterns = [
    path('measurements/<int:pk>/pdf/', MeasurementPDFReportView.as_view(), name='measurement-pdf-report'),
    path('calibration-card/pdf/', CalibrationCardPDFView.as_view(), name='calibration-card-pdf'),
]
