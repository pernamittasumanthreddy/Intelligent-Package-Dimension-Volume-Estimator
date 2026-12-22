"""CSV export generator for PackVision AI measurements."""
import csv
import io
from django.http import HttpResponse


CSV_HEADERS = [
    'Package ID',
    'Package Name',
    'Owner Email',
    'Package Type',
    'Detected Shape',
    'Length (cm)',
    'Width (cm)',
    'Height (cm)',
    'Volume (cm3)',
    'Volume (L)',
    'Dim Weight (kg)',
    'Weight Category',
    'Shipping Category',
    'Confidence (%)',
    'Calibration Method',
    'Status',
    'Created At (UTC)',
]


def build_measurements_csv_response(queryset, filename: str = 'packvision-measurements.csv') -> HttpResponse:
    """Serialize a Measurement queryset into a downloadable UTF-8 CSV HttpResponse."""
    buffer = io.StringIO()
    writer = csv.writer(buffer)
    writer.writerow(CSV_HEADERS)

    for m in queryset.select_related('package', 'package__user').iterator():
        writer.writerow([
            m.package.package_code,
            m.package.package_name,
            m.package.user.email,
            m.detected_package_type or m.package.package_type,
            m.detected_shape or '',
            f'{m.length_cm:.2f}' if m.length_cm is not None else '',
            f'{m.width_cm:.2f}' if m.width_cm is not None else '',
            f'{m.height_cm:.2f}' if m.height_cm is not None else '',
            f'{m.volume_cm3:.2f}' if m.volume_cm3 is not None else '',
            f'{m.volume_litres:.4f}' if m.volume_litres is not None else '',
            f'{m.dim_weight_kg:.2f}' if m.dim_weight_kg is not None else '',
            m.weight_category or '',
            m.shipping_category or '',
            f'{m.confidence_score * 100:.1f}',
            m.calibration_method,
            m.processing_status,
            m.created_at.strftime('%Y-%m-%d %H:%M:%S'),
        ])

    response = HttpResponse(buffer.getvalue(), content_type='text/csv; charset=utf-8')
    response['Content-Disposition'] = f'attachment; filename="{filename}"'
    return response
