"""Generate an exact-scale printable ISO ID-1 (8.56 x 5.398 cm) PackVision calibration card PDF."""
import io
from reportlab.lib import colors
from reportlab.lib.pagesizes import A4
from reportlab.lib.units import cm
from reportlab.pdfgen import canvas

CHARCOAL = colors.HexColor('#171A1D')
IVORY = colors.HexColor('#F5F2EA')
ORANGE = colors.HexColor('#F47738')
MUTED = colors.HexColor('#6B7075')

CARD_W = 8.56 * cm
CARD_H = 5.398 * cm


def generate_calibration_card_pdf() -> bytes:
    buf = io.BytesIO()
    c = canvas.Canvas(buf, pagesize=A4)
    page_w, page_h = A4

    c.setTitle('PackVision AI — Printable Calibration Card (8.56 x 5.40 cm)')

    # Header instructions
    c.setFont('Helvetica-Bold', 18)
    c.setFillColor(CHARCOAL)
    c.drawString(2.2 * cm, page_h - 2.6 * cm, 'PackVision AI — Printable Calibration Card')

    c.setFont('Helvetica', 10)
    c.setFillColor(MUTED)
    c.drawString(2.2 * cm, page_h - 3.3 * cm, 'Print this page at 100% / Actual Size (disable "Fit to Page"). Cut along the dashed border.')
    c.drawString(2.2 * cm, page_h - 3.85 * cm, 'Verify width with a ruler: exact ISO/IEC 7810 ID-1 size = 8.56 cm × 5.40 cm (85.6 mm × 54.0 mm).')

    # Card position centered horizontally
    x = (page_w - CARD_W) / 2.0
    y = page_h - 11.2 * cm

    # Dashed cut guide
    c.saveState()
    c.setDash(4, 3)
    c.setStrokeColor(MUTED)
    c.setLineWidth(0.75)
    c.rect(x - 0.15 * cm, y - 0.15 * cm, CARD_W + 0.3 * cm, CARD_H + 0.3 * cm)
    c.restoreState()

    # Exact-scale dark charcoal card body
    c.setFillColor(CHARCOAL)
    c.rect(x, y, CARD_W, CARD_H, stroke=0, fill=1)

    # Industrial orange fiducial markers (recognized by PackVision CV calibration detector)
    c.setFillColor(ORANGE)
    c.rect(x + 0.55 * cm, y + CARD_H - 0.9 * cm, 1.8 * cm, 0.38 * cm, stroke=0, fill=1)
    c.rect(x + CARD_W - 2.35 * cm, y + 0.52 * cm, 1.8 * cm, 0.38 * cm, stroke=0, fill=1)
    c.rect(x + 0.55 * cm, y + 0.52 * cm, 0.35 * cm, 0.85 * cm, stroke=0, fill=1)
    c.rect(x + CARD_W - 0.9 * cm, y + CARD_H - 1.37 * cm, 0.35 * cm, 0.85 * cm, stroke=0, fill=1)

    # Minimal crisp center markings
    c.setFillColor(IVORY)
    c.setFont('Helvetica-Bold', 11)
    c.drawCentredString(x + CARD_W / 2.0, y + CARD_H / 2.0 + 0.18 * cm, 'PACKVISION.AI')
    c.setFont('Helvetica', 7.5)
    c.setFillColor(colors.HexColor('#C5C9CC'))
    c.drawCentredString(x + CARD_W / 2.0, y + CARD_H / 2.0 - 0.3 * cm, 'REFERENCE CARD  |  85.6 × 54.0 mm')

    # Dimension ruler verification ticks below card
    ruler_y = y - 1.4 * cm
    c.setStrokeColor(CHARCOAL)
    c.setLineWidth(1)
    c.line(x, ruler_y, x + CARD_W, ruler_y)
    for mm in range(0, 86, 5):
        tx = x + (mm / 10.0) * cm
        tick_h = 0.35 * cm if mm % 10 == 0 else 0.18 * cm
        c.line(tx, ruler_y, tx, ruler_y + tick_h)
        if mm % 10 == 0:
            c.setFont('Helvetica', 7)
            c.setFillColor(CHARCOAL)
            c.drawCentredString(tx, ruler_y - 0.38 * cm, str(mm // 10))
    c.setFont('Helvetica', 8)
    c.drawCentredString(x + CARD_W / 2.0, ruler_y - 0.85 * cm, 'Verification Scale (cm) — Card width must measure exactly 8.56 cm')

    # Placement tips
    tips_y = ruler_y - 2.6 * cm
    c.setFont('Helvetica-Bold', 11)
    c.setFillColor(CHARCOAL)
    c.drawString(2.2 * cm, tips_y, 'Photography Tips for Accurate Calibration:')
    c.setFont('Helvetica', 9.5)
    c.setFillColor(MUTED)
    tips = [
        '1. Place the card flat on the same tabletop surface beside the package with clear separation.',
        '2. Keep both the full package and all 4 edges of the card inside the camera frame.',
        '3. Avoid heavy glare or strong shadows falling across the card markers.',
        '4. Capture an additional side-view image or enter known height for tighter volume estimates.',
    ]
    for i, t in enumerate(tips):
        c.drawString(2.2 * cm, tips_y - (0.65 + i * 0.55) * cm, t)

    c.showPage()
    c.save()
    return buf.getvalue()
