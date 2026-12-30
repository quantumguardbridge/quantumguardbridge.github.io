#!/usr/bin/env python3
"""Original article illustrations (1200x627). No text that needs translating. Run from web/: python3 scripts/make-art.py"""
from pathlib import Path

NAVY, TEAL, MINT, PAPER, BLUE, RED, GREY = '#0b1f3a', '#0f766e', '#5eead4', '#f7f5f0', '#1d4ed8', '#f87171', '#64748b'
def rect(x, y, w, h, fill='none', stroke=MINT, sw=3, rx=16, extra=''):
    return f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="{rx}" fill="{fill}" stroke="{stroke}" stroke-width="{sw}" {extra}/>'
def line(d, stroke=MINT, sw=3, extra=''):
    return f'<path d="{d}" fill="none" stroke="{stroke}" stroke-width="{sw}" stroke-linecap="round" {extra}/>'
def text(x, y, s, size=28, fill=PAPER, anchor='middle', weight=600):
    return f'<text x="{x}" y="{y}" font-family="Inter,Arial,sans-serif" font-size="{size}" font-weight="{weight}" fill="{fill}" text-anchor="{anchor}">{s}</text>'
def dot(x, y, r=9, fill=MINT): return f'<circle cx="{x}" cy="{y}" r="{r}" fill="{fill}"/>'
def doc(x, y, w=190, h=250, rows=6, hot=2):
    out = rect(x, y, w, h, '#12294a')
    for i in range(rows):
        out += rect(x + 22, y + 30 + i * 34, w - 44, 14, RED if i == hot else '#31507c', 'none', 0, 7)
    return out
def lock(x, y, colour=MINT):
    return line(f'M{x-22} {y}v-22a22 22 0 0 1 44 0v22', colour, 7) + rect(x - 34, y, 68, 52, colour, 'none', 0, 8)

ART = {
 'nist-ir-8547': line('M100 450H1100', GREY, 5) + ''.join(dot(x, 450) + text(x, 505, s) for x, s in ((150, '2026'), (640, '2030'), (1050, '2035')))
    + line('M640 450V250', '#fbbf24', 5, 'stroke-dasharray="12 10"') + line('M1050 450V250', RED, 6)
    + rect(150, 120, 330, 210, '#12294a') + ''.join(text(180, 180 + i * 55, s, 30, PAPER, 'start') + dot(440, 170 + i * 55, 11, RED) for i, s in enumerate(('RSA', 'ECDSA', 'ECDH')))
    + text(640, 220, '>2030', 36, '#fbbf24') + text(1050, 220, '>2035', 36, RED),
 'canada-suppliers': line('M110 470C330 470 330 320 600 320S900 170 1090 170', GREY, 10)
    + ''.join(dot(x, y, 16) + text(x, y + 58, s) for x, y, s in ((250, 440, '04/2026'), (600, 320, '2031'), (960, 193, '2035')))
    + rect(90, 110, 250, 190, '#12294a') + ''.join(rect(125 + i * 65, 170, 35, 100, TEAL, 'none', 0, 6) for i in range(3)) + line('M115 160L215 115L315 160', MINT, 8)
    + doc(850, 290, 200, 250, 6, 3),
 'tls-hybrid': rect(80, 190, 210, 170, '#12294a') + rect(910, 190, 210, 170, '#12294a') + lock(185, 265) + lock(1015, 265)
    + line('M290 235C450 100 750 100 910 235', BLUE, 8) + line('M290 315C450 450 750 450 910 315', MINT, 8)
    + text(600, 112, 'X25519', 32, '#93c5fd') + text(600, 465, 'ML-KEM-768', 32, MINT) + rect(470, 235, 260, 80, TEAL, 'none', 0, 40) + text(600, 286, 'X25519MLKEM768', 24)
    + line('M600 135V235M600 315V415', GREY, 3, 'stroke-dasharray="6 8"') + rect(440, 510, 320, 70, 'none', '#fbbf24') + text(600, 556, 'RSA / ECDSA cert', 28, '#fbbf24'),
 'crypto-agility': rect(90, 220, 260, 180, '#12294a') + ''.join(rect(125, 260 + i * 42, 190, 18, '#31507c', 'none', 0, 9) for i in range(3))
    + rect(470, 190, 90, 240, TEAL, 'none', 0, 18) + text(515, 320, 'API', 28) + line('M350 310H470', MINT, 6)
    + rect(720, 120, 260, 110, 'none', RED, 4, 16, 'stroke-dasharray="14 10"') + text(850, 188, 'RSA-2048', 32, RED)
    + rect(720, 390, 260, 110, '#12294a') + text(850, 458, 'ML-DSA', 32, MINT) + line('M560 270L720 175', GREY, 4, 'stroke-dasharray="8 10"') + line('M560 350L720 445', MINT, 6)
    + line('M1030 190C1130 260 1130 370 1030 440', MINT, 7) + line('M1030 440l48-4M1030 440l16-46', MINT, 7),
 'ot-embedded': rect(470, 80, 610, 470, 'none', GREY, 4, 28, 'stroke-dasharray="16 12"')
    + rect(620, 180, 310, 190, '#12294a') + ''.join(dot(670 + i * 52, 225, 12, MINT if i < 3 else GREY) for i in range(5)) + ''.join(rect(660 + i * 62, 275, 36, 60, '#31507c', 'none', 0, 6) for i in range(4))
    + ''.join(dot(x, 470, 30, '#12294a') + dot(x, 470, 12) + line(f'M{x} 440V370', MINT, 4) for x in (660, 775, 890))
    + rect(400, 250, 140, 120, TEAL, 'none', 0, 16) + lock(470, 300, PAPER) + line('M140 310H400', BLUE, 7) + line('M540 310H620', MINT, 7) + dot(120, 310, 44, BLUE)
    + ''.join(rect(90 + i * 100, 500, 80, 50, TEAL if i == 0 else '#12294a') + text(130 + i * 100, 534, str(i + 1)) for i in range(3)),
 'first-90-days': ''.join(rect(90 + i * 350, 170, 320, 300, '#12294a') + text(250 + i * 350, 250, s, 52, MINT) for i, s in enumerate(('1–30', '31–60', '61–90')))
    + dot(250, 350, 34) + line('M200 430c10-60 90-60 100 0', MINT, 8) + line('M570 330a55 55 0 1 0 110 0a55 55 0 1 0-110 0M665 370l60 60', MINT, 8)
    + line('M870 420V310H960V350H1040V290', MINT, 8) + line('M120 540H1080', GREY, 8) + dot(250, 540, 16) + dot(600, 540, 16) + dot(950, 540, 16),
 'what-is-a-cbom': line('M600 160V230M300 230H900M300 230V300M600 230V300M900 230V300M300 390V450M900 390V450', GREY, 4)
    + rect(450, 80, 300, 80, TEAL, 'none') + text(600, 132, 'web-01:443', 30)
    + ''.join(rect(170 + i * 300, 300, 260, 90, '#12294a') + text(300 + i * 300, 355, s, 28) for i, s in enumerate(('X.509', 'TLS 1.3', 'libssl')))
    + rect(170, 450, 260, 90, 'none', RED) + text(300, 505, 'RSA-2048', 28, RED) + rect(770, 450, 260, 90, 'none') + text(900, 505, 'AES-256-GCM', 28, MINT),
 'harvest-now-decrypt-later': line('M90 250H470', BLUE, 8) + ''.join(dot(x, 250, 13, PAPER) for x in (150, 250, 350)) + lock(470, 225)
    + line('M300 250C300 420 380 430 470 430', RED, 6, 'stroke-dasharray="12 10"') + ''.join(rect(480, 370 + i * 46, 220, 36, '#12294a', MINT, 3, 8) + dot(505, 388 + i * 46, 6) for i in range(4))
    + line('M700 450H880', GREY, 6, 'stroke-dasharray="4 16"') + dot(990, 450, 90, '#12294a') + ''.join(f'<ellipse cx="990" cy="450" rx="80" ry="30" fill="none" stroke="{MINT}" stroke-width="3" transform="rotate({a} 990 450)"/>' for a in (0, 60, 120))
    + text(990, 320, '?', 70, RED),
 'cnsa-2-0-january-2027': line('M100 470H1100', GREY, 6) + ''.join(dot(x, 470, 16) + text(x, 525, s) for x, s in ((200, '2027'), (600, '2030'), (1000, '2031')))
    + rect(120, 130, 250, 220, '#12294a') + lock(245, 215) + ''.join(rect(480 + i * 70, 170 + i * 35, 180, 200, '#12294a') for i in range(3))
    + text(710, 355, 'ML-KEM-1024', 22, MINT) + line('M200 470V370M600 470V420M1000 470V300', MINT, 4, 'stroke-dasharray="10 8"') + dot(1000, 260, 34, TEAL),
 'news-standards': doc(380, 130, 220, 340) + doc(640, 170, 220, 340, 8, 4) + dot(600, 480, 44, TEAL) + line('M578 480l16 16l30-34', PAPER, 8),
 'news-government': line('M360 260L600 130L840 260Z', MINT, 8) + ''.join(rect(400 + i * 115, 290, 55, 180, '#12294a') for i in range(4)) + rect(350, 480, 500, 40, TEAL, 'none'),
 'news-industry': ''.join(line(f'M600 310L{x} {y}', GREY, 5) + dot(x, y, 46, '#12294a') + dot(x, y, 16) for x, y in ((300, 160), (900, 160), (230, 420), (970, 420), (600, 530), (600, 90))) + dot(600, 310, 80, TEAL) + lock(600, 298, PAPER),
}
DRAFTS = {'nist-ir-8547', 'canada-suppliers', 'tls-hybrid', 'crypto-agility', 'ot-embedded'}
for name, body in ART.items():
    folder = Path('drafts/art') if name in DRAFTS else Path('public/articles')
    if name in DRAFTS and not Path('drafts').is_dir():
        continue
    folder.mkdir(parents=True, exist_ok=True)
    (folder / f'{name}.svg').write_text(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 627" width="1200" height="627"><rect width="1200" height="627" fill="{NAVY}"/>{body}</svg>\n')
