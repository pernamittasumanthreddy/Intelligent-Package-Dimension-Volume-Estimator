from django.http import HttpResponse
from rest_framework import permissions, status, views
from rest_framework.response import Response

from accounts.permissions import IsOwnerOrAdmin
from measurements.models import Measurement
from .pdf_generator import generate_measurement_pdf
from .calibration_card_pdf import generate_calibration_card_pdf


class MeasurementPDFReportView(views.APIView):
    permission_classes = [permissions.IsAuthenticated, IsOwnerOrAdmin]

    def get(self, request, pk: int):
        try:
            measurement = Measurement.objects.select_related('package', 'package__user').get(pk=pk)
        except Measurement.DoesNotExist:
            return Response({'detail': 'Measurement not found.'}, status=status.HTTP_404_NOT_FOUND)
        self.check_object_permissions(request, measurement)

        pdf_bytes = generate_measurement_pdf(measurement)
        response = HttpResponse(pdf_bytes, content_type='application/pdf')
        filename = f'PackVision-{measurement.package.package_code}.pdf'
        response['Content-Disposition'] = f'attachment; filename="{filename}"'
        return response


class CalibrationCardPDFView(views.APIView):
    """Download an exact-scale printable ISO ID-1 PackVision calibration card PDF."""

    permission_classes = [permissions.AllowAny]

    def get(self, request):
        pdf_bytes = generate_calibration_card_pdf()
        response = HttpResponse(pdf_bytes, content_type='application/pdf')
        response['Content-Disposition'] = 'attachment; filename="PackVision-Calibration-Card-ID1.pdf"'
        return response
