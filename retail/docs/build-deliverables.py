"""Build the technical report, printable cards, and source package."""
import json
from pathlib import Path
from zipfile import ZIP_DEFLATED, ZipFile

from reportlab.graphics import renderPDF
from reportlab.graphics.barcode.qr import QrCodeWidget
from reportlab.graphics.shapes import Drawing
from reportlab.lib.colors import HexColor
from reportlab.lib.styles import ParagraphStyle
from reportlab.pdfgen.canvas import Canvas
from reportlab.platypus import Paragraph

ROOT = Path(__file__).resolve().parents[1]
DOCS = ROOT / 'docs'
INK = HexColor('#203e32')
MINT = HexColor('#e7efe8')
PAPER = (595, 842)
CARDS = [
    ('JHOL-TEE-A', 'Sun-Fade Boxy Tee'),
    ('JHOL-TEE-B', 'Loose Drop-Shoulder Tee'),
    ('JHOL-TEE-C', 'Enzyme Washed Tee'),
]


def label(canvas, x, y, text, size=11, font='Helvetica', color=INK):
    canvas.setFillColor(color)
    canvas.setFont(font, size)
    canvas.drawString(x, y, text)


def cards():
    canvas = Canvas(str(DOCS / 'demo-qr.pdf'), pagesize=PAPER)
    canvas.setTitle('ThreadIQ demo garment QR cards')
    label(canvas, 46, 784, 'ThreadIQ Atelier', 29, 'Times-Roman')
    label(canvas, 46, 758, 'Print this page for the retail kiosk. Team JHOL assigned these demo codes.')
    for index, (code, name) in enumerate(CARDS):
        y = 540 - index * 222
        qr = QrCodeWidget(code)
        x0, y0, x1, y1 = qr.getBounds()
        scale_x, scale_y = 146 / (x1-x0), 146 / (y1-y0)
        drawing = Drawing(146, 146, transform=[scale_x, 0, 0, scale_y, -x0*scale_x, -y0*scale_y])
        drawing.add(qr)
        renderPDF.draw(drawing, canvas, 50, y)
        label(canvas, 220, y+89, name, 16, 'Helvetica-Bold')
        label(canvas, 220, y+63, code, 15, 'Courier')
        label(canvas, 220, y+39, 'Scan or type the code in the kiosk.', 10)
        canvas.setStrokeColor(HexColor('#C4CBC4'))
        canvas.line(46, y-22, 549, y-22)
    canvas.save()


def heading(canvas, title, page):
    canvas.setFillColor(INK)
    canvas.rect(0, 748, 595, 94, fill=1, stroke=0)
    label(canvas, 42, 813, 'TEAM JHOL  /  VIT VELLORE  /  IIT MADRAS STARTUP SERIES', 10, 'Helvetica-Bold', MINT)
    label(canvas, 42, 773, title, 29, 'Times-Roman', MINT)
    label(canvas, 42, 35, 'THREADIQ ATELIER  /  ROUND 2  /  15 DECEMBER 2026', 9)
    label(canvas, 526, 35, f'{page} / 2', 9)


def section(canvas, y, title, body):
    label(canvas, 42, y, title, 14, 'Helvetica-Bold')
    paragraph = Paragraph(body, ParagraphStyle('body', fontSize=11, leading=15, textColor=INK))
    _, height = paragraph.wrap(511, 700)
    paragraph.drawOn(canvas, 42, y-9-height)
    return y-30-height


def diagram(canvas, y, boxes):
    width, gap = 117, 14
    for i, (title, sub) in enumerate(boxes):
        x = 42 + (width+gap)*i
        canvas.setFillColor(MINT)
        canvas.roundRect(x, y-53, width, 53, 5, fill=1, stroke=0)
        label(canvas, x+8, y-20, title, 10, 'Helvetica-Bold')
        label(canvas, x+8, y-37, sub, 8)
        if i < len(boxes)-1:
            canvas.setStrokeColor(INK)
            canvas.line(x+width, y-26, x+width+gap-2, y-26)
            canvas.line(x+width+gap-6, y-29, x+width+gap-2, y-26)
            canvas.line(x+width+gap-6, y-23, x+width+gap-2, y-26)


def technical_report():
    result = json.loads((DOCS / 'test-summary.json').read_text(encoding='utf-8-sig'))
    canvas = Canvas(str(DOCS / 'technical-report.pdf'), pagesize=PAPER)
    canvas.setTitle('ThreadIQ Atelier | Round 2 technical report')
    canvas.setAuthor('Team JHOL')
    heading(canvas, 'The working retail prototype', 1)
    y = section(canvas, 717, 'Shopper journey', 'Start the browser kiosk, consent, select or scan a garment, enter three flat tee measurements, select fit, and compare. The result shows ranked sizes, differences, alternatives and range warnings. Feedback or Skip finishes the session. End, navigation away or two minutes of inactivity clears entered measurements and stops camera capture.')
    y = section(canvas, y, 'Product lookup and data', 'The three demonstration identifiers refer to 15 chart entries across three KND cuts. The app uses the centimetre columns from sections 9, 10 and 13. KND states a 2.5 cm tolerance. Camera QR decoding uses bundled jsQR with browser barcode detection when available. USB keyboard-mode scanners and manual codes both submit through the product field. Unknown codes are rejected. <link href="https://kndbrand.com/pages/size-guide"><u>KND size guide</u></link>')
    y = section(canvas, y, 'A transparent size recommendation', 'Score = 0.50 × chest gap + 0.30 × shoulder gap + 0.20 × length gap. The gaps are absolute distances from the adjusted target. Snug subtracts 2 cm from chest and 0.5 cm from shoulders. Roomy adds those values. Length is fixed. Scores within one billionth of the minimum tie. Other scores within 0.35 points are close alternatives.')
    y = section(canvas, y, 'A reproducible example', 'For a reference tee of 63 cm chest, 59 cm shoulders and 67 cm length, Regular chooses Sun-Fade M with a score of 0.00 and Loose Drop-Shoulder L with a score of 1.60. The L is eight centimetres longer, beyond the published tolerance. The app prompts the shopper to check dimensions or try on. The score describes the measurement gap.')
    y = section(canvas, y, 'Camera experiment', 'MediaPipe Pose Landmarker Lite runs in the browser after separate consent and a versioned runtime and model download. The kiosk uses shoulder and hip landmarks, visibility thresholds and a brightness check for positioning guidance. Manual flat garment measurements drive every recommendation. Physical body measurement and body-to-garment conversion require a validated method.')
    y = section(canvas, y, 'Dashboard and privacy', 'The kiosk records aggregate counts by garment and size, Yes and No totals, and elapsed time from consent to finish. Storage is limited to the browser tab. The app keeps no garment input values or frames in the dashboard. These comparisons describe demo activity.')
    assert y > 48, y
    canvas.showPage()
    heading(canvas, 'Architecture and verification', 2)
    label(canvas, 42, 716, 'Current implementation', 14, 'Helvetica-Bold')
    diagram(canvas, 700, [('Kiosk / Atelier','Consent and input'),('Local catalogue','Published garment rows'),('Scoring engine','Rank and explain'),('Results','Optional demo totals')])
    y = section(canvas, 625, 'Runtime boundaries', 'Node serves the assets. The browser handles identification, scoring, video and session state. There is no database. The Validation Lab reads the recorded test summary and calculates sample outputs live. The pose experiment uses external assets from jsDelivr and Google Cloud Storage on demand.')
    label(canvas, 42, y, 'Proposed retail pilot', 14, 'Helvetica-Bold')
    diagram(canvas, y-13, [('Retail catalogue','Approve chart and SKU'),('Managed kiosk','Deploy in store'),('Pilot records','Anonymous outcomes'),('Try-on study','Evaluate starting size')])
    y = section(canvas, y-85, 'Verification evidence', f"{result['passed']} Node tests passed, {result['failed']} failed and {result['skipped']} skipped. The run includes all 18 original cases. Edge exercised the full kiosk at 375 px and 1280 px, verified dashboard updates, timeout reset, chart expansion and permission denial. Real QR decoding used generated frames. Real MediaPipe inference drew landmarks from Google’s test image presented as a video stream.")
    y = section(canvas, y, 'Limits and requirements', 'Physical webcam, printed QR, USB scanner and mirror hardware require an on-device rehearsal. Three cuts from one brand limit coverage. The catalogue is maintained manually and there is no retailer stock connection. Wash prediction, physical measurement and fit accuracy remain outside the verified scope. Confirm fit or sales outcomes in a retailer pilot.')
    y = section(canvas, y, 'Launch for the demonstration', 'Use Node.js 24 and a current browser. Extract the source ZIP, run <font name="Courier">npm test</font> and <font name="Courier">npm start</font>, then open http://127.0.0.1:8080/kiosk.html. Use the JHOL-TEE-B card or enter its code. A secure browser context is required for camera use. Use the manual flow for an offline demo.')
    assert y > 48, y
    canvas.save()


def source_zip():
    paths = [ROOT / name for name in [
        'index.html', 'style.css', 'atelier.svg', 'kiosk.html', 'retail.css', 'lab.html',
        'dashboard.html', 'package.json', 'README.md', 'server.js', 'build-report.pdf'
    ]]
    for folder in ['src', 'tests', 'docs', 'vendor']:
        paths.extend(path for path in (ROOT / folder).rglob('*') if path.is_file() and '__pycache__' not in path.parts)
    with ZipFile(ROOT / 'ThreadIQ-Round-2-Retail.zip', 'w', ZIP_DEFLATED) as package:
        for path in sorted(paths):
            package.write(path, 'ThreadIQ/' + path.relative_to(ROOT).as_posix())
    with ZipFile(ROOT / 'ThreadIQ-Round-2-Retail.zip') as package:
        assert package.testzip() is None
        print(f'{len(package.namelist())} files packaged and verified.')


if __name__ == '__main__':
    cards()
    technical_report()
    source_zip()
