from io import BytesIO
from pathlib import Path

from reportlab.lib import colors
from reportlab.lib.pagesizes import A4, landscape
from reportlab.lib.utils import ImageReader
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.pdfgen import canvas

ASSETS_DIR = Path(__file__).resolve().parent / 'assets'
CAMPUS_IMAGE_PATH = ASSETS_DIR / 'college-building.jpg'

NAVY = colors.HexColor('#0E1F33')
GOLD = colors.HexColor('#C89B3C')
GOLD_LIGHT = colors.HexColor('#E7C87D')
CREAM = colors.HexColor('#FAF3E4')
SLATE = colors.HexColor('#334155')

_TAMIL_FONT_NAME = None


def _get_tamil_font():
    """Register a system Tamil TrueType font if available."""
    global _TAMIL_FONT_NAME
    if _TAMIL_FONT_NAME is not None:
        return _TAMIL_FONT_NAME

    candidates = [
        Path('C:/Windows/Fonts/Nirmala.ttf'),
        Path('C:/Windows/Fonts/latha.ttf'),
        Path('/usr/share/fonts/truetype/noto/NotoSansTamil-Regular.ttf'),
    ]
    for font_path in candidates:
        if font_path.exists():
            try:
                pdfmetrics.registerFont(TTFont('TamilFont', str(font_path)))
                _TAMIL_FONT_NAME = 'TamilFont'
                return _TAMIL_FONT_NAME
            except Exception:
                continue

    _TAMIL_FONT_NAME = ''
    return ''


def build_certificate_pdf(participant_name: str) -> bytes:
    """
    Generate a landscape A4 PDF Certificate of Participation for REALIZE YOURSELF 2027
    with the participant's confirmed full name inserted.
    """
    buffer = BytesIO()
    page_w, page_h = landscape(A4)
    c = canvas.Canvas(buffer, pagesize=(page_w, page_h))
    c.setTitle(f'REALIZE YOURSELF 2027 Certificate - {participant_name}')

    # Cream parchment background
    c.setFillColor(CREAM)
    c.rect(0, 0, page_w, page_h, stroke=0, fill=1)

    # Subtle campus photo watermark at the bottom if asset exists
    if CAMPUS_IMAGE_PATH.exists():
        c.saveState()
        c.setFillAlpha(0.14)
        img = ImageReader(str(CAMPUS_IMAGE_PATH))
        img_h = page_h * 0.34
        c.drawImage(img, 24, 24, width=page_w - 48, height=img_h, preserveAspectRatio=False, mask='auto')
        c.restoreState()

    # Outer Navy & Inner Gold Borders
    c.setStrokeColor(NAVY)
    c.setLineWidth(14)
    c.rect(20, 20, page_w - 40, page_h - 40, stroke=1, fill=0)

    c.setStrokeColor(GOLD)
    c.setLineWidth(2.5)
    c.rect(34, 34, page_w - 68, page_h - 68, stroke=1, fill=0)

    center_x = page_w / 2

    # Institution & Organizer Header
    c.setFillColor(NAVY)
    c.setFont('Times-Bold', 24)
    c.drawCentredString(center_x, page_h - 86, 'JAMAL MOHAMED COLLEGE')

    c.setFillColor(SLATE)
    c.setFont('Helvetica-Bold', 11)
    c.drawCentredString(center_x, page_h - 106, '( A U T O N O M O U S )   •   T I R U C H I R A P P A L L I')

    c.setFont('Helvetica-Bold', 12)
    c.drawCentredString(center_x, page_h - 128, 'Human Development Centre – Manitha Mempattu Maiyam')

    # Event Title
    c.setFillColor(NAVY)
    c.setFont('Times-Bold', 30)
    c.drawCentredString(center_x, page_h - 180, 'REALIZE YOURSELF 2027')

    tamil_font = _get_tamil_font()
    if tamil_font:
        c.setFillColor(GOLD)
        c.setFont(tamil_font, 15)
        c.drawCentredString(center_x, page_h - 206, 'உன்னை உணர்')
        tagline_y = page_h - 230
    else:
        tagline_y = page_h - 208

    c.setFillColor(SLATE)
    c.setFont('Times-Italic', 14)
    c.drawCentredString(center_x, tagline_y, '"Embrace today, empower tomorrow."')

    # Certificate of Participation Ribbon
    ribbon_w = 430
    ribbon_h = 38
    ribbon_y = page_h - 288
    c.setFillColor(NAVY)
    c.setStrokeColor(GOLD)
    c.setLineWidth(1.8)
    c.rect(center_x - ribbon_w / 2, ribbon_y, ribbon_w, ribbon_h, stroke=1, fill=1)

    c.setFillColor(GOLD_LIGHT)
    c.setFont('Times-Bold', 18)
    c.drawCentredString(center_x, ribbon_y + 12, 'CERTIFICATE OF PARTICIPATION')

    # Presentation Line & Confirmed Participant Name
    c.setFillColor(SLATE)
    c.setFont('Helvetica', 13)
    c.drawCentredString(center_x, ribbon_y - 38, 'This is proudly presented to')

    # Scale font size gently for long names
    name_font_size = 30 if len(participant_name) <= 28 else 24 if len(participant_name) <= 44 else 19
    c.setFillColor(NAVY)
    c.setFont('Times-Bold', name_font_size)
    c.drawCentredString(center_x, ribbon_y - 84, participant_name)

    c.setStrokeColor(GOLD)
    c.setLineWidth(1.5)
    c.line(center_x - 210, ribbon_y - 96, center_x + 210, ribbon_y - 96)

    c.setFillColor(SLATE)
    c.setFont('Helvetica', 12.5)
    c.drawCentredString(
        center_x,
        ribbon_y - 124,
        'for active participation in the REALIZE YOURSELF 2027 programme.',
    )

    c.showPage()
    c.save()
    return buffer.getvalue()
