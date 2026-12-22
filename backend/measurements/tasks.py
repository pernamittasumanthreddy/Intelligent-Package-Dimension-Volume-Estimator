from celery import shared_task
from .models import Measurement
from .services import run_measurement_analysis


@shared_task
def process_measurement_task(measurement_id: int, inputs: dict | None = None):
    measurement = Measurement.objects.select_related('package').get(pk=measurement_id)
    run_measurement_analysis(measurement, inputs=inputs)
    return measurement.processing_status
