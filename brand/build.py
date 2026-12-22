"""Builds every Rahul Malkan logo file from one geometry.

The mark: R and M joined by a teacher's tick. The R has no leg of its own;
its leg is the short arm of the tick, and the long arm rises through the M's
first stroke and flicks above it. Letters are flat-cut (print), the tick has
round ends (pen).

Run:  python brand/build.py      (from rahulmalkan-web/)
Writes SVGs to brand/svg/. Nothing goes into the site until a logo is chosen.
"""
import math
import os
import shutil

from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
from fontTools.ttLib import TTFont
from shapely.geometry import LineString, Polygon, box
from shapely.ops import unary_union

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
OUT = os.path.join(HERE, 'svg')
FONT = os.path.join(ROOT, 'public', 'fonts', 'cabinet-800.woff2')

INK, PAPER, BRAND, HI = '#0C0C10', '#F2F2EE', '#0B4F5E', '#E1FF3C'

# ---------------------------------------------------------------- mark geometry
# Letters sit in a cap band y = 0..100. Units are arbitrary; everything scales.
W = 17            # stroke weight
SX = W / 2        # R stem centreline
TOP = W / 2       # top bar centreline
BX, RAD = 32, 21  # R bowl: straight part ends at BX, radius RAD
LX = 34           # tick starts here, on the bowl's lower bar
XV = 58           # tick's low point
XA1 = 92          # M's first apex, on the tick's long arm
XM, YM = 114, 60  # M's middle vertex
XA2 = 138.5       # M's right stem centreline
BOT = 100         # baseline
VDROP = 10        # tick dips this far below the baseline
FLICK = 24        # tick runs on this far past the M's apex


def arc(cx, cy, r, a0, a1, n=48):
    return [(cx + r * math.cos(a0 + (a1 - a0) * i / n), cy + r * math.sin(a0 + (a1 - a0) * i / n)) for i in range(n + 1)]


def mark_shapes():
    by = TOP + 2 * RAD
    band = box(-100, 0, 400, BOT)  # flat cut at cap height and baseline
    r_line = [(SX, BOT + 20), (SX, TOP), (BX, TOP)] + arc(BX, TOP + RAD, RAD, -math.pi / 2, math.pi / 2)[1:] + [(SX, by)]
    R = LineString(r_line).buffer(W / 2, cap_style='flat', join_style='mitre', mitre_limit=12)

    vb = BOT - W / 2 + VDROP
    dx, dy = XA1 - XV, TOP - vb
    L = math.hypot(dx, dy)
    ux, uy = dx / L, dy / L
    start = (XA1 - ux * 14, TOP - uy * 14)
    M = LineString([start, (XA1, TOP), (XM, YM), (XA2, TOP), (XA2, BOT + 20)]).buffer(W / 2, cap_style='flat', join_style='mitre', mitre_limit=12)
    letters = unary_union([R, M]).intersection(band)

    end = (XA1 + ux * FLICK, TOP + uy * FLICK)
    tick = LineString([(LX, by), (XV, vb), end]).buffer(W / 2, cap_style='round', join_style='round', quad_segs=24)
    return letters.difference(tick), tick


def d_of(geom):
    polys = getattr(geom, 'geoms', [geom])
    out = []
    for p in polys:
        for ring in [p.exterior, *p.interiors]:
            pts = list(ring.coords)[:-1]
            out.append('M' + ' L'.join(f'{x:.2f},{y:.2f}' for x, y in pts) + 'Z')
    return ''.join(out)


LETTERS, TICK = mark_shapes()
MB = unary_union([LETTERS, TICK]).bounds  # mark bounds (x0, y0, x1, y1)

# ---------------------------------------------------------------- wordmark
font = TTFont(FONT)
gs = font.getGlyphSet()
cmap = font.getBestCmap()
UPM = font['head'].unitsPerEm
CAP = font['OS/2'].sCapHeight
hmtx = font['hmtx']


def kern_table():
    pairs = {}
    gpos = font['GPOS'].table
    for lk in gpos.LookupList.Lookup:
        for st in lk.SubTable:
            if lk.LookupType == 9:
                st = st.ExtSubTable
            if getattr(st, 'LookupType', lk.LookupType) != 2:
                continue
            if st.Format == 1:
                for i, first in enumerate(st.Coverage.glyphs):
                    for pvr in st.PairSet[i].PairValueRecord:
                        v = pvr.Value1.XAdvance if pvr.Value1 and hasattr(pvr.Value1, 'XAdvance') else 0
                        pairs.setdefault((first, pvr.SecondGlyph), v or 0)
            elif st.Format == 2:
                c1, c2 = st.ClassDef1.classDefs, st.ClassDef2.classDefs
                for first in st.Coverage.glyphs:
                    k1 = c1.get(first, 0)
                    rec = st.Class1Record[k1]
                    for second in font.getGlyphOrder():
                        k2 = c2.get(second, 0)
                        v = rec.Class2Record[k2].Value1
                        x = getattr(v, 'XAdvance', 0) if v else 0
                        if x:
                            pairs.setdefault((first, second), x)
    return pairs


KERN = kern_table()
TRACK = -35  # same -0.035em tracking as the site's display type


def wordmark(text):
    """Outlined text. Returns (d, width) in font units, baseline at y=0, y down."""
    names = [cmap[ord(ch)] for ch in text]
    x, parts = 0, []
    for i, g in enumerate(names):
        pen = SVGPathPen(gs)
        gs[g].draw(TransformPen(pen, (1, 0, 0, -1, x, 0)))
        parts.append(pen.getCommands())
        adv = hmtx[g][0]
        if i < len(names) - 1:
            adv += KERN.get((g, names[i + 1]), 0) + TRACK
        x += adv
    return ''.join(parts), x - TRACK


# ---------------------------------------------------------------- files
def svg_doc(vb, body, title='Rahul Malkan'):
    x0, y0, w, h = vb
    return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{x0:.2f} {y0:.2f} {w:.2f} {h:.2f}" role="img" aria-label="{title}">'
            f'<title>{title}</title>{body}</svg>\n')


def mark_body(ink, tick, dx=0, dy=0, s=1):
    t = f' transform="translate({dx:.2f} {dy:.2f}) scale({s:.4f})"' if (dx or dy or s != 1) else ''
    return f'<g{t}><path fill="{ink}" d="{d_of(LETTERS)}"/><path fill="{tick}" d="{d_of(TICK)}"/></g>'


def write(name, text):
    with open(os.path.join(OUT, name), 'w', encoding='utf8') as f:
        f.write(text)


def build():
    os.makedirs(OUT, exist_ok=True)
    pad = 6
    mvb = (MB[0] - pad, MB[1] - pad, MB[2] - MB[0] + 2 * pad, MB[3] - MB[1] + 2 * pad)

    marks = {
        'rm-mark.svg': (INK, BRAND),            # on paper, white, lime
        'rm-mark-reverse.svg': (PAPER, HI),     # on petrol, ink, photos
        'rm-mark-ink.svg': (INK, INK),          # one colour
        'rm-mark-white.svg': ('#FFFFFF', '#FFFFFF'),
    }
    for n, (a, b) in marks.items():
        write(n, svg_doc(mvb, mark_body(a, b), 'Rahul Malkan monogram'))

    # Wordmark: cap height = 60% of the mark's letters, centred on the letter band.
    wd, ww = wordmark('Rahul Malkan')
    s = (BOT * 0.6) / CAP
    gap = BOT * 0.36
    tx = MB[2] + gap
    ty = BOT / 2 + (CAP * s) / 2
    word = lambda c: f'<path fill="{c}" transform="translate({tx:.2f} {ty:.2f}) scale({s:.5f})" d="{wd}"/>'
    hx1 = tx + ww * s
    hvb = (MB[0] - pad, MB[1] - pad, hx1 - MB[0] + 2 * pad, MB[3] - MB[1] + 2 * pad)
    write('rm-logo.svg', svg_doc(hvb, mark_body(INK, BRAND) + word(INK)))
    write('rm-logo-reverse.svg', svg_doc(hvb, mark_body(PAPER, HI) + word(PAPER)))
    write('rm-logo-ink.svg', svg_doc(hvb, mark_body(INK, INK) + word(INK)))

    # Stacked: mark centred over the wordmark.
    s2 = (BOT * 0.42) / CAP
    wW = ww * s2
    mW = MB[2] - MB[0]
    total = max(wW, mW)
    mdx = (total - mW) / 2 - MB[0]
    wy = MB[3] + BOT * 0.34 + CAP * s2
    wx = (total - wW) / 2
    word2 = lambda c: f'<path fill="{c}" transform="translate({wx:.2f} {wy:.2f}) scale({s2:.5f})" d="{wd}"/>'
    descent = 0.22 * UPM * s2
    svb = (-pad, MB[1] - pad, total + 2 * pad, wy + descent - MB[1] + 2 * pad)
    write('rm-logo-stacked.svg', svg_doc(svb, mark_body(INK, BRAND, dx=mdx) + word2(INK)))
    write('rm-logo-stacked-reverse.svg', svg_doc(svb, mark_body(PAPER, HI, dx=mdx) + word2(PAPER)))

    # App icon and favicon: petrol square, reverse mark at 64% width.
    def icon(size=512, radius=0.225, frac=0.64, bg=BRAND, ink=PAPER, tick=HI, circle=False):
        sc = size * frac / mW
        mh = (MB[3] - MB[1]) * sc
        dx = (size - mW * sc) / 2 - MB[0] * sc
        dy = (size - mh) / 2 - MB[1] * sc
        shape = (f'<circle cx="{size/2}" cy="{size/2}" r="{size/2}" fill="{bg}"/>' if circle
                 else f'<rect width="{size}" height="{size}" rx="{size*radius:.1f}" fill="{bg}"/>')
        return svg_doc((0, 0, size, size), shape + mark_body(ink, tick, dx, dy, sc), 'Rahul Malkan')

    write('rm-app-icon.svg', icon())
    write('rm-avatar.svg', icon(circle=True, frac=0.58))
    write('rm-avatar-ink.svg', icon(circle=True, frac=0.58, bg=INK))
    write('favicon.svg', icon(size=64, radius=0.25, frac=0.74))

    # Not wired into the site yet: copy files into public/ only once a logo is approved.
    print('mark bounds', [round(v, 1) for v in MB], 'kern pairs', len(KERN))


if __name__ == '__main__':
    build()
