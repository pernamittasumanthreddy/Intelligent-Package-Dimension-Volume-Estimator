from django.http import HttpResponse
from rest_framework import permissions, status, views
from rest_framework.response import Response

from accounts.permissions import IsOwnerOrAdmin
from measurements.models import Measurement
from .pdf_generator import generate_measurement_pdf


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
