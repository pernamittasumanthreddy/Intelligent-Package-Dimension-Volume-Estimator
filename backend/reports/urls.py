from django.urls import path
from .views import MeasurementPDFReportView

urlpatterns = [
    path('measurements/<int:pk>/pdf/', MeasurementPDFReportView.as_view(), name='measurement-pdf-report'),
]
