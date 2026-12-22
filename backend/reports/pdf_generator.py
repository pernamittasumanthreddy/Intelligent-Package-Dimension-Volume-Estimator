"""ReportLab PDF measurement report generator for PackVision AI."""
import io
import os
from reportlab.lib import colors
from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.lib.units import cm
from reportlab.platypus import (
    Image as RLImage,
    Paragraph,
    SimpleDocTemplate,
    Spacer,
    Table,
    TableStyle,
)

CHARCOAL = colors.HexColor('#171A1D')
IVORY = colors.HexColor('#F5F2EA')
ORANGE = colors.HexColor('#F47738')
MUTED = colors.HexColor('#6B7075')
LINE = colors.HexColor('#DDD5C2')
SUCCESS = colors.HexColor('#2E7D5B')


def generate_measurement_pdf(measurement) -> bytes:
    """Build a crisp, industrial-styled downloadable PDF report for a Measurement record."""
    buffer = io.BytesIO()
    doc = SimpleDocTemplate(
        buffer,
        pagesize=A4,
        leftMargin=1.8 * cm,
        rightMargin=1.8 * cm,
        topMargin=1.6 * cm,
        bottomMargin=1.6 * cm,
        title=f'PackVision Report - {measurement.package.package_code}',
    )

    styles = getSampleStyleSheet()
    title_style = ParagraphStyle(
        'PVTitle', parent=styles['Heading1'], fontName='Helvetica-Bold', fontSize=20, textColor=colors.white, spaceAfter=4
    )
    sub_style = ParagraphStyle(
        'PVSub', parent=styles['Normal'], fontName='Helvetica', fontSize=9.5, textColor=colors.HexColor('#C5C9CC')
    )
    section_style = ParagraphStyle(
        'PVSection', parent=styles['Heading2'], fontName='Helvetica-Bold', fontSize=11, textColor=CHARCOAL, spaceBefore=14, spaceAfter=6
    )
    note_style = ParagraphStyle(
        'PVNote', parent=styles['Normal'], fontName='Helvetica', fontSize=8.5, textColor=MUTED, leading=12
    )

    story = []

    # Dark header banner
    header = Table(
        [[
            Paragraph('PACKVISION AI', title_style),
            Paragraph(
                f'<b>REPORT ID:</b> {measurement.package.package_code}<br/>'
                f'<b>DATE:</b> {measurement.created_at.strftime("%Y-%m-%d %H:%M UTC")}<br/>'
                f'<b>STATUS:</b> {measurement.processing_status.replace("_", " ").upper()}',
                ParagraphStyle('PVMeta', parent=sub_style, alignment=2, leading=13),
            ),
        ]],
        colWidths=[10.2 * cm, 7.2 * cm],
    )
    header.setStyle(TableStyle([
        ('BACKGROUND', (0, 0), (-1, -1), CHARCOAL),
        ('LINEBELOW', (0, 0), (-1, -1), 3, ORANGE),
        ('LEFTPADDING', (0, 0), (-1, -1), 14),
        ('RIGHTPADDING', (0, 0), (-1, -1), 14),
        ('TOPPADDING', (0, 0), (-1, -1), 14),
        ('BOTTOMPADDING', (0, 0), (-1, -1), 14),
        ('VALIGN', (0, 0), (-1, -1), 'MIDDLE'),
    ]))
    story.append(header)
    story.append(Spacer(1, 14))

    # Annotated CV Image preview if present
    img_path = None
    if measurement.annotated_image and os.path.exists(measurement.annotated_image.path):
        img_path = measurement.annotated_image.path
    elif measurement.package.package_image and os.path.exists(measurement.package.package_image.path):
        img_path = measurement.package.package_image.path

    if img_path:
        try:
            img = RLImage(img_path, width=15.0 * cm, height=9.2 * cm, kind='proportional')
            img.hAlign = 'CENTER'
            story.append(img)
            story.append(Spacer(1, 10))
        except Exception:
            pass

    # Key dimension KPI strip
    def fmt(val, suffix=''):
        return f'{val:.2f}{suffix}' if val is not None else '—'

    kpi_table = Table(
        [
            ['LENGTH', 'WIDTH', 'HEIGHT', 'VOLUME (L)', 'CONFIDENCE'],
            [
                fmt(measurement.length_cm, ' cm'),
                fmt(measurement.width_cm, ' cm'),
                fmt(measurement.height_cm, ' cm'),
                f'{measurement.volume_litres:.3f} L' if measurement.volume_litres is not None else '—',
                f'{measurement.confidence_score * 100:.1f}%',
            ],
        ],
        colWidths=[3.48 * cm] * 5,
    )
    kpi_table.setStyle(TableStyle([
        ('BACKGROUND', (0, 0), (-1, 0), IVORY),
        ('BACKGROUND', (0, 1), (-1, 1), colors.white),
        ('TEXTCOLOR', (0, 0), (-1, 0), MUTED),
        ('TEXTCOLOR', (0, 1), (-1, 1), CHARCOAL),
        ('TEXTCOLOR', (3, 1), (3, 1), ORANGE),
        ('TEXTCOLOR', (4, 1), (4, 1), SUCCESS),
        ('FONTNAME', (0, 0), (-1, 0), 'Helvetica-Bold'),
        ('FONTNAME', (0, 1), (-1, 1), 'Helvetica-Bold'),
        ('FONTSIZE', (0, 0), (-1, 0), 7.5),
        ('FONTSIZE', (0, 1), (-1, 1), 12),
        ('ALIGN', (0, 0), (-1, -1), 'CENTER'),
        ('GRID', (0, 0), (-1, -1), 0.75, LINE),
        ('TOPPADDING', (0, 0), (-1, -1), 8),
        ('BOTTOMPADDING', (0, 0), (-1, -1), 8),
    ]))
    story.append(kpi_table)

    # Package & Measurement details table
    story.append(Paragraph('Package & Calibration Summary', section_style))
    detail_rows = [
        ['Package ID', measurement.package.package_code, 'Package Name', measurement.package.package_name],
        ['Package Type', measurement.detected_package_type or measurement.package.package_type, 'Detected Shape', measurement.detected_shape or 'Unknown'],
        ['Volume (cm³)', fmt(measurement.volume_cm3, ' cm³'), 'Girth (2×(W+H))', fmt(measurement.girth_cm, ' cm')],
        ['Dimensional Weight', fmt(measurement.dim_weight_kg, ' kg'), 'Weight Category', measurement.weight_category or 'Not provided'],
        ['Shipping Category', measurement.shipping_category or 'Pending', 'Dimensional Size', measurement.dimensional_size or '—'],
        ['Suggested Class', measurement.suggested_packaging_class or '—', 'Calibration Method', measurement.calibration_method.replace('_', ' ').title()],
        ['Scale Factor', fmt(measurement.px_per_cm, ' px/cm'), 'Height Source', measurement.height_source.replace('_', ' ').title() or '—'],
        ['Model Version', measurement.model_version_label, 'Analysis Time', f'{measurement.processing_time_ms} ms'],
    ]
    detail_table = Table(detail_rows, colWidths=[3.5 * cm, 5.2 * cm, 3.6 * cm, 5.1 * cm])
    detail_table.setStyle(TableStyle([
        ('BACKGROUND', (0, 0), (0, -1), IVORY),
        ('BACKGROUND', (2, 0), (2, -1), IVORY),
        ('FONTNAME', (0, 0), (0, -1), 'Helvetica-Bold'),
        ('FONTNAME', (2, 0), (2, -1), 'Helvetica-Bold'),
        ('FONTSIZE', (0, 0), (-1, -1), 8.5),
        ('TEXTCOLOR', (0, 0), (-1, -1), CHARCOAL),
        ('GRID', (0, 0), (-1, -1), 0.5, LINE),
        ('TOPPADDING', (0, 0), (-1, -1), 6),
        ('BOTTOMPADDING', (0, 0), (-1, -1), 6),
        ('LEFTPADDING', (0, 0), (-1, -1), 7),
    ]))
    story.append(detail_table)

    story.append(Spacer(1, 14))
    uncertainty = f'±{measurement.uncertainty_pct:.1f}%' if measurement.uncertainty_pct else 'Dependent on calibration'
    story.append(Paragraph(
        f'<b>Calibration & Accuracy Disclaimer:</b> {measurement.calibration_label or "No reference recorded"}. '
        f'Estimated measurement uncertainty: {uncertainty}. '
        'Dimensions generated from a single image are computer-vision estimates calibrated against your '
        'reference card or known dimension; always verify final parcel dimensions against a certified physical '
        'scale/dimensioner prior to binding freight invoicing. '
        f'Weight note: {measurement.weight_basis or "User weight input not provided."}',
        note_style,
    ))
    story.append(Spacer(1, 8))
    story.append(Paragraph('Generated locally by PackVision AI — Intelligent Package Dimension & Volume Estimator.', note_style))

    doc.build(story)
    return buffer.getvalue()
