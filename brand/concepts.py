"""Logo directions for Rahul Malkan, side by side, for choosing one.

Run:  python brand/concepts.py   (from rahulmalkan-web/)
Writes brand/concepts/<nn-name>/*.svg and brand/concepts/index.html.
Nothing here touches the site.
"""
import math
import os

from fontTools.pens.basePen import BasePen
from fontTools.ttLib import TTFont
from shapely import affinity
from shapely.geometry import LineString, Point, Polygon, box
from shapely.ops import unary_union

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
OUT = os.path.join(HERE, 'concepts')
FONTS = os.path.join(ROOT, 'public', 'fonts')

INK, PAPER, BRAND, HI = '#0C0C10', '#F2F2EE', '#0B4F5E', '#E1FF3C'
SURFACES = {
    'paper': {'bg': PAPER, 'ink': INK, 'accent': BRAND, 'hl': HI, 'onhl': INK},
    'petrol': {'bg': BRAND, 'ink': PAPER, 'accent': HI, 'hl': HI, 'onhl': INK},
    'ink': {'bg': INK, 'ink': PAPER, 'accent': HI, 'hl': HI, 'onhl': INK},
}


# ---------------------------------------------------------------- fonts as shapes
class FlatPen(BasePen):
    """Flattens glyph outlines into point rings."""

    def __init__(self, glyphset, steps=14):
        super().__init__(glyphset)
        self.rings, self.cur, self.steps = [], [], steps

    def _moveTo(self, p):
        self.cur = [p]

    def _lineTo(self, p):
        self.cur.append(p)

    def _curveToOne(self, p1, p2, p3):
        p0 = self.cur[-1]
        for i in range(1, self.steps + 1):
            t = i / self.steps
            u = 1 - t
            self.cur.append((u**3 * p0[0] + 3 * u * u * t * p1[0] + 3 * u * t * t * p2[0] + t**3 * p3[0],
                             u**3 * p0[1] + 3 * u * u * t * p1[1] + 3 * u * t * t * p2[1] + t**3 * p3[1]))

    def _qCurveToOne(self, p1, p2):
        p0 = self.cur[-1]
        for i in range(1, self.steps + 1):
            t = i / self.steps
            u = 1 - t
            self.cur.append((u * u * p0[0] + 2 * u * t * p1[0] + t * t * p2[0], u * u * p0[1] + 2 * u * t * p1[1] + t * t * p2[1]))

    def _closePath(self):
        if len(self.cur) > 2:
            self.rings.append(self.cur)
        self.cur = []

    _endPath = _closePath


class Face:
    def __init__(self, name):
        self.f = TTFont(os.path.join(FONTS, name + '.woff2'))
        self.gs = self.f.getGlyphSet()
        self.cmap = self.f.getBestCmap()
        self.cap = self.f['OS/2'].sCapHeight
        self.hmtx = self.f['hmtx']
        self.kern = self._kern()
        self._cache = {}

    def _kern(self):
        pairs = {}
        if 'GPOS' not in self.f:
            return pairs
        order = self.f.getGlyphOrder()
        for lk in self.f['GPOS'].table.LookupList.Lookup:
            for st in lk.SubTable:
                if lk.LookupType == 9:
                    st = st.ExtSubTable
                if getattr(st, 'LookupType', lk.LookupType) != 2:
                    continue
                if st.Format == 1:
                    for i, first in enumerate(st.Coverage.glyphs):
                        for pvr in st.PairSet[i].PairValueRecord:
                            v = getattr(pvr.Value1, 'XAdvance', 0) if pvr.Value1 else 0
                            pairs.setdefault((first, pvr.SecondGlyph), v or 0)
                elif st.Format == 2:
                    c1, c2 = st.ClassDef1.classDefs, st.ClassDef2.classDefs
                    for first in st.Coverage.glyphs:
                        rec = st.Class1Record[c1.get(first, 0)]
                        for second in order:
                            v = rec.Class2Record[c2.get(second, 0)].Value1
                            x = getattr(v, 'XAdvance', 0) if v else 0
                            if x:
                                pairs.setdefault((first, second), x)
        return pairs

    def glyph(self, g):
        if g not in self._cache:
            pen = FlatPen(self.gs)
            self.gs[g].draw(pen)
            geom = Polygon()
            for ring in pen.rings:
                p = Polygon([(x, -y) for x, y in ring]).buffer(0)
                geom = geom.symmetric_difference(p)
            self._cache[g] = geom
        return self._cache[g]

    def text(self, s, cap=100, track=0.0):
        """Shape of s with cap height `cap`, baseline y=0 (y down), starting x=0. Returns (geom, advance)."""
        k = cap / self.cap
        names = [self.cmap[ord(c)] for c in s]
        x, parts = 0, []
        for i, g in enumerate(names):
            parts.append(affinity.translate(self.glyph(g), x, 0))
            adv = self.hmtx[g][0]
            if i < len(names) - 1:
                adv += self.kern.get((g, names[i + 1]), 0) + track * 1000
            x += adv
        geom = affinity.scale(unary_union(parts), k, k, origin=(0, 0))
        return geom, (x) * k

    def glyphs(self, s, cap=100, track=0.0):
        """Per-glyph shapes with their advances, for setting type on a curve."""
        k = cap / self.cap
        names = [self.cmap[ord(c)] for c in s]
        out = []
        for i, g in enumerate(names):
            adv = self.hmtx[g][0]
            if i < len(names) - 1:
                adv += self.kern.get((g, names[i + 1]), 0) + track * 1000
            out.append((affinity.scale(self.glyph(g), k, k, origin=(0, 0)), adv * k))
        return out


C800, C700, C500 = Face('cabinet-800'), Face('cabinet-700'), Face('cabinet-500')


def caps(face, s, cap=100, track=0.0):
    g, adv = face.text(s, cap, track)
    return affinity.translate(g, 0, cap), adv


# ---------------------------------------------------------------- geometry helpers
def arc(cx, cy, r, a0, a1, n=48):
    return [(cx + r * math.cos(a0 + (a1 - a0) * i / n), cy + r * math.sin(a0 + (a1 - a0) * i / n)) for i in range(n + 1)]


def quad(p0, p1, p2, n=40):
    return [((1 - t) ** 2 * p0[0] + 2 * (1 - t) * t * p1[0] + t * t * p2[0], (1 - t) ** 2 * p0[1] + 2 * (1 - t) * t * p1[1] + t * t * p2[1])
            for t in (i / n for i in range(n + 1))]


def seg(a, b, step=1.0):
    n = max(2, int(math.dist(a, b) / step))
    return [(a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n) for i in range(n + 1)]


def nib(points, width, angle):
    """A broad-nib pen dragged along points: thick across the nib, hairline along it."""
    a = math.radians(angle)
    vx, vy = math.cos(a) * width / 2, -math.sin(a) * width / 2
    quads = []
    for p, q in zip(points, points[1:]):
        quads.append(Polygon([(p[0] - vx, p[1] - vy), (p[0] + vx, p[1] + vy), (q[0] + vx, q[1] + vy), (q[0] - vx, q[1] - vy)]).convex_hull)
    return unary_union(quads)


def bounds(items):
    return unary_union([g for g, _ in items]).bounds


def move(items, dx=0, dy=0, s=1):
    return [(affinity.translate(affinity.scale(g, s, s, origin=(0, 0)), dx, dy), r) for g, r in items]


def d_of(geom):
    polys = getattr(geom, 'geoms', [geom])
    out = []
    for p in polys:
        if p.is_empty or p.geom_type != 'Polygon':
            continue
        for ring in [p.exterior, *p.interiors]:
            pts = list(ring.coords)[:-1]
            out.append('M' + 'L'.join(f'{x:.2f},{y:.2f}' for x, y in pts) + 'Z')
    return ''.join(out)


def lockup(mark, word, cap_ratio=0.6, gap_ratio=0.36, band=(0, 100)):
    """Mark on the left, wordmark centred on the mark's letter band."""
    mb = bounds(mark)
    h = band[1] - band[0]
    cap = h * cap_ratio
    geom, _ = word(cap)
    wb = geom.bounds
    tx = mb[2] + h * gap_ratio - wb[0]
    ty = band[0] + h / 2 + cap / 2
    return mark + [(affinity.translate(geom, tx, ty), 'ink')]


# ---------------------------------------------------------------- 01 Tick
def c_tick():
    import importlib.util
    spec = importlib.util.spec_from_file_location('build', os.path.join(HERE, 'build.py'))
    b = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(b)
    mark = [(b.LETTERS, 'ink'), (b.TICK, 'accent')]
    logo = lockup(mark, lambda cap: C800.text('Rahul Malkan', cap, -0.035))
    return mark, logo


# ---------------------------------------------------------------- 02 Ledger
def c_ledger():
    R, rw_ = caps(C800, 'R', 100)
    M, _ = caps(C800, 'M', 100)
    rb, mbb = R.bounds, M.bounds
    gap, w = 13, 11
    div_x = rb[2] + gap
    M = affinity.translate(M, div_x + w + gap - mbb[0], 0)
    mb = M.bounds
    top = -gap - w
    bar = box(rb[0] - 4, top, mb[2] + 4, top + w)
    div = box(div_x, top, div_x + w, 100 + 16)
    mark = [(unary_union([R, M]), 'ink'), (unary_union([bar, div]), 'accent')]
    logo = lockup(mark, lambda cap: C800.text('Rahul Malkan', cap, -0.035), band=(top, 100))
    return mark, logo


# ---------------------------------------------------------------- 03 Final figure
def double_rule(x0, x1, y, w=8, g=7):
    return unary_union([box(x0, y, x1, y + w), box(x0, y + w + g, x1, y + 2 * w + g)])


def c_final():
    word, _ = caps(C800, 'Rahul Malkan', 100, -0.035)
    wb = word.bounds
    logo = [(word, 'ink'), (double_rule(wb[0], wb[2], 100 + 20, 9, 8), 'accent')]
    rm, _ = caps(C800, 'RM', 100, -0.02)
    rb = rm.bounds
    mark = [(rm, 'ink'), (double_rule(rb[0], rb[2], 100 + 16, 11, 9), 'accent')]
    return mark, logo


# ---------------------------------------------------------------- 04 One line
def c_line():
    # One pen line: R stem, bowl, leg down to the baseline, straight up into
    # the M, and out of the M's last stem into an underline that runs back
    # under both letters, like a signature.
    W = 12
    h = W / 2
    r = 21
    bx = 24
    by = h + 2 * r
    xl, xm, ym, xr = 70, 99, 64, 128
    tail = quad((xr, 88), (xr + 4, 120), (xr - 30, 119))[1:] + quad((xr - 30, 119), (40, 117), (-14, 128))[1:]
    pts = ([(h, 100 - h), (h, h), (bx, h)] + arc(bx, h + r, r, -math.pi / 2, math.pi / 2)[1:]
           + [(h + 8, by), (xl, 100 - h), (xl, h), (xm, ym), (xr, h), (xr, 88)] + tail)
    line = LineString(pts).buffer(W / 2, cap_style='round', join_style='round', quad_segs=24)
    mark = [(line, 'ink')]
    logo = lockup(mark, lambda cap: C700.text('Rahul Malkan', cap, -0.03), cap_ratio=0.5)
    return mark, logo


# ---------------------------------------------------------------- 05 Seal
def arc_text(face, s, cap, track, radius, top=True):
    gl = face.glyphs(s, cap, track)
    L = sum(a for _, a in gl)
    out, pos = [], 0.0
    for g, adv in gl:
        mid = pos + adv / 2
        if top:
            phi = -math.pi / 2 + (mid - L / 2) / radius
            rot = math.degrees(phi) + 90
        else:
            phi = math.pi / 2 - (mid - L / 2) / radius
            rot = math.degrees(phi) - 90
        gg = affinity.translate(g, -adv / 2, 0)
        gg = affinity.rotate(gg, rot, origin=(0, 0))
        out.append(affinity.translate(gg, radius * math.cos(phi), radius * math.sin(phi)))
        pos += adv
    return unary_union(out)


def star(cx, cy, r):
    pts = []
    for i in range(8):
        a = -math.pi / 2 + i * math.pi / 4
        rr = r if i % 2 == 0 else r * 0.34
        pts.append((cx + rr * math.cos(a), cy + rr * math.sin(a)))
    return Polygon(pts)


def c_seal():
    ring = Point(0, 0).buffer(100, 128).difference(Point(0, 0).buffer(92, 128))
    inner = Point(0, 0).buffer(66, 128).difference(Point(0, 0).buffer(63.5, 128))
    top = arc_text(C800, 'PROF. RAHUL MALKAN', 12, 0.09, 73, top=True)
    bot = arc_text(C800, 'KANDIVALI, MUMBAI', 12, 0.09, 85, top=False)
    stars = unary_union([star(-79, 0, 5.5), star(79, 0, 5.5)])
    rm, _ = C800.text('RM', 46, -0.02)
    b = rm.bounds
    rm = affinity.translate(rm, -(b[0] + b[2]) / 2, -(b[1] + b[3]) / 2 - 5)
    rb = rm.bounds
    rule = double_rule(rb[0], rb[2], rb[3] + 7, 4.5, 4)
    seal = unary_union([ring, inner, top, bot, stars, rm, rule])
    mark = [(seal, 'accent')]
    return mark, mark


# ---------------------------------------------------------------- 06 Heritage
def c_heritage():
    # Block R, refined from the 2020 logo: heavy, square, one diagonal leg.
    st, tb = 27, 25
    Rw = 80
    by0, by1 = 40, 58
    body = unary_union([
        box(0, 0, st, 100), box(0, 0, Rw - 14, tb),
        Point(Rw - 14, 14).buffer(14, 32).intersection(box(Rw - 14, 0, Rw, 28)),
        box(Rw - st, 14, Rw, by1 - 14), Point(Rw - 14, by1 - 14).buffer(14, 32).intersection(box(Rw - 14, by1 - 28, Rw, by1)),
        box(0, by0, Rw - 14, by1),
    ])
    leg = Polygon([(34, by1 - 2), (34 + st + 4, by1 - 2), (Rw + 4, 100), (Rw + 4 - st - 6, 100)])
    R = unary_union([body, leg]).intersection(box(-1, 0, 200, 100))
    # M, written with a broad nib, ending in the pen line that rose off the old logo.
    x0 = 96
    path = (quad((x0 - 2, 98), (x0 + 4, 46), (x0 + 13, 5), 60)
            + seg((x0 + 13, 5), (x0 + 35, 76), 0.5)[1:] + seg((x0 + 35, 76), (x0 + 57, 5), 0.5)[1:]
            + quad((x0 + 57, 5), (x0 + 55, 64), (x0 + 62, 92), 60)[1:]
            + quad((x0 + 62, 92), (x0 + 67, 101), (x0 + 77, 93), 40)[1:])
    M = nib(path, 24, 32).simplify(0.15)
    mark = [(R, 'accent'), (M, 'ink')]
    logo = lockup(mark, lambda cap: C800.text('Rahul Malkan', cap, -0.035), cap_ratio=0.56, gap_ratio=0.3)
    return mark, logo


# ---------------------------------------------------------------- 07 Highlighter
def swipe(x0, x1, y0, y1, tilt=-2.2):
    s = 10
    p = Polygon([(x0 - 6, y0), (x1 + 8 + s, y0), (x1 + 8, y1), (x0 - 6 - s, y1)])
    return affinity.rotate(p, tilt, origin='center')


def highlight(text_geom, hl):
    return [(hl, 'hl'), (text_geom.difference(hl), 'ink'), (text_geom.intersection(hl), 'onhl')]


def c_highlight():
    rahul, adv = caps(C800, 'Rahul ', 100, -0.035)
    malkan, _ = caps(C800, 'Malkan', 100, -0.035)
    malkan = affinity.translate(malkan, adv, 0)
    mb = malkan.bounds
    hl = swipe(mb[0], mb[2], -6, 110)
    logo = [(rahul, 'ink')] + highlight(malkan, hl)
    rm, _ = caps(C800, 'RM', 100, -0.02)
    rb = rm.bounds
    mark = highlight(rm, swipe(rb[0], rb[2], -8, 112, -3))
    return mark, logo


CONCEPTS = [
    ('01-tick', 'Tick', c_tick, 'The R has no leg of its own. Its leg is a teacher\'s tick that runs on into the M. Letters are print, the tick is pen.'),
    ('02-ledger', 'Ledger', c_ledger, 'R and M set in a T-account, the first drawing every accounts student learns. Debit on the left, credit on the right.'),
    ('03-final-figure', 'Final figure', c_final, 'The name with a double underline, the way a balanced total is ruled off in the books.'),
    ('04-one-line', 'One line', c_line, 'R and M drawn in one stroke without lifting the pen. One idea runs into the next.'),
    ('05-seal', 'Seal', c_seal, 'A checking stamp for certificates, merch and books: the mark of a paper that has been seen and signed off.'),
    ('06-heritage', 'Heritage', c_heritage, 'The 2020 logo, refined. Block R kept for the alumni who know it, the pen M rewritten with a real broad nib.'),
    ('07-highlighter', 'Highlighter', c_highlight, 'A lime highlighter swipe, the way students mark what matters. Ties straight into the site\'s lime.'),
]


# ---------------------------------------------------------------- output
def svg(items, surface, pad=8, size=None, shape=None, frac=0.62, title='Rahul Malkan'):
    c = SURFACES[surface]
    x0, y0, x1, y1 = bounds(items)
    if size:  # icon: square or circle with the art centred
        w, h = x1 - x0, y1 - y0
        k = size * frac / max(w, h * 0.92)
        dx = size / 2 - (x0 + w / 2) * k
        dy = size / 2 - (y0 + h / 2) * k
        bg = (f'<circle cx="{size/2}" cy="{size/2}" r="{size/2}" fill="{c["bg"]}"/>' if shape == 'circle'
              else f'<rect width="{size}" height="{size}" rx="{size*0.225:.1f}" fill="{c["bg"]}"/>')
        body = ''.join(f'<path fill="{c[r]}" d="{d_of(g)}"/>' for g, r in items if not g.is_empty)
        return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {size} {size}" role="img" aria-label="{title}">{bg}'
                f'<g transform="translate({dx:.2f} {dy:.2f}) scale({k:.4f})">{body}</g></svg>\n')
    vb = (x0 - pad, y0 - pad, x1 - x0 + 2 * pad, y1 - y0 + 2 * pad)
    body = ''.join(f'<path fill="{c[r]}" d="{d_of(g)}"/>' for g, r in items if not g.is_empty)
    return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{vb[0]:.2f} {vb[1]:.2f} {vb[2]:.2f} {vb[3]:.2f}" role="img" aria-label="{title}">'
            f'{body}</svg>\n')


def write(path, text):
    os.makedirs(os.path.dirname(path), exist_ok=True)
    with open(path, 'w', encoding='utf8') as f:
        f.write(text)


def build():
    cards = []
    for slug, name, fn, idea in CONCEPTS:
        mark, logo = fn()
        d = os.path.join(OUT, slug)
        for s in ('paper', 'petrol'):
            write(os.path.join(d, f'logo-{s}.svg'), svg(logo, s))
            write(os.path.join(d, f'mark-{s}.svg'), svg(mark, s))
        write(os.path.join(d, 'avatar.svg'), svg(mark, 'petrol', size=512, shape='circle', frac=0.56))
        write(os.path.join(d, 'avatar-paper.svg'), svg(mark, 'paper', size=512, shape='circle', frac=0.56))
        write(os.path.join(d, 'app-icon.svg'), svg(mark, 'petrol', size=512, frac=0.62))
        write(os.path.join(d, 'favicon.svg'), svg(mark, 'petrol', size=64, frac=0.78))
        cards.append((slug, name, idea))
        print('built', slug)
    write(os.path.join(OUT, 'index.html'), sheet(cards))


def sheet(cards):
    rows = []
    for i, (slug, name, idea) in enumerate(cards):
        rows.append(f'''
<section class="card">
  <header><span class="n">{i+1:02d}</span><h2>{name}</h2><p>{idea}</p></header>
  <div class="grid">
    <div class="big paper"><img class="{slug[3:]}" src="{slug}/logo-paper.svg"></div>
    <div class="big petrol"><img class="{slug[3:]}" src="{slug}/logo-petrol.svg"></div>
    <div class="side">
      <img class="av" src="{slug}/avatar.svg"><img class="av" src="{slug}/avatar-paper.svg">
      <div class="tiny"><img src="{slug}/app-icon.svg" style="width:64px"><img src="{slug}/favicon.svg" style="width:32px"><img src="{slug}/favicon.svg" style="width:16px"></div>
    </div>
  </div>
</section>''')
    avatars = ''.join(f'<figure><img src="{s}/avatar.svg"><figcaption>{i+1:02d} {n}</figcaption></figure>' for i, (s, n, _) in enumerate(cards))
    return f'''<!doctype html><html><head><meta charset="utf-8"><title>Rahul Malkan logo directions</title>
<style>
@font-face{{font-family:Cab;src:url(../../public/fonts/cabinet-800.woff2)}}
@font-face{{font-family:Sat;src:url(../../public/fonts/satoshi-500.woff2)}}
body{{margin:0;background:#16161B;color:#F2F2EE;font:16px/1.5 Sat,system-ui;padding:48px}}
h1{{font:800 44px/1 Cab;letter-spacing:-.03em;margin:0 0 6px}} .lead{{color:#9a9aa3;margin:0 0 36px}}
.card{{background:#1E1E24;border-radius:22px;padding:28px;margin-bottom:28px}}
header{{display:flex;gap:18px;align-items:baseline;margin-bottom:20px}} .n{{font:800 15px Cab;color:#E1FF3C}}
h2{{font:800 28px/1 Cab;letter-spacing:-.02em;margin:0;min-width:180px}} header p{{margin:0;color:#b9b9c1;max-width:720px}}
.grid{{display:grid;grid-template-columns:1fr 1fr 300px;gap:14px}}
.big{{border-radius:16px;display:grid;place-items:center;height:300px;padding:0 40px}} .big img{{max-width:100%;max-height:130px}} .big img.seal{{max-height:220px}}
.paper{{background:#F2F2EE}} .petrol{{background:#0B4F5E}}
.side{{display:grid;grid-template-columns:1fr 1fr;gap:14px;align-items:center;justify-items:center}}
.av{{width:130px}} .tiny{{grid-column:1/3;display:flex;gap:18px;align-items:center;background:#F2F2EE;border-radius:12px;padding:14px 20px;width:100%;box-sizing:border-box}}
.row{{display:flex;gap:26px;flex-wrap:wrap;background:#1E1E24;border-radius:22px;padding:28px}}
figure{{margin:0;text-align:center}} figure img{{width:120px}} figcaption{{font-size:13px;color:#9a9aa3;margin-top:6px}}
.row.small figure img{{width:40px}}
</style></head><body>
<h1>Rahul Malkan: logo directions</h1><p class="lead">Seven routes. Each shown on paper, on petrol, as a profile picture and at favicon size.</p>
{''.join(rows)}
<h2 style="margin:40px 0 16px">As a profile picture</h2>
<div class="row">{avatars}</div>
<div class="row small" style="margin-top:14px">{avatars}</div>
</body></html>
'''


if __name__ == '__main__':
    build()
