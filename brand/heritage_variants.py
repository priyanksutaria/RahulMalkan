"""Four new takes on the 2020 Rahul Malkan logo, same design grounds.

Every variant keeps the old logo's parts: the arch R with a notch on its
right side, a blade leaving the notch, three slanted M strokes rising left
to right with the last one hooking under, the pen with its ink trail, and
the name underneath. What changes is how the curves and stroke ends are drawn.

  wing    tapered brush strokes, a swept wing, a long hairline swash
  copper  copperplate: thick downstrokes joined by hairlines, a dip pen
  facet   cut geometry: stroke tops on one rising trend line, chamfers
  soft    rounded everything, friendly and app-like

Run:  python brand/heritage_variants.py   (from rahulmalkan-web/)
Writes brand/heritage/<variant>/*.svg and brand/heritage/variants.html.
"""
import math
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from concepts import C500, C700, C800, bounds, caps, quad  # noqa: E402
import heritage as H  # noqa: E402
from shapely import affinity  # noqa: E402
from shapely.geometry import LineString, Point, Polygon, box  # noqa: E402
from shapely.ops import unary_union  # noqa: E402

OUT = os.path.join(H.HERE, 'heritage')
K, SW = H.K, H.SW


# ---------------------------------------------------------------- helpers
def cubic(p0, p1, p2, p3, n=48):
    out = []
    for i in range(n + 1):
        t = i / n
        u = 1 - t
        out.append((u**3 * p0[0] + 3 * u * u * t * p1[0] + 3 * u * t * t * p2[0] + t**3 * p3[0],
                    u**3 * p0[1] + 3 * u * u * t * p1[1] + 3 * u * t * t * p2[1] + t**3 * p3[1]))
    return out


def line(a, b, n=24):
    return [(a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n) for i in range(n + 1)]


def vstroke(segments):
    """A pen line whose width changes along it. segments: [(points, w0, w1, ease)]."""
    pts, ws = [], []
    for points, w0, w1, ease in segments:
        n = len(points) - 1
        for i, p in enumerate(points):
            if pts and i == 0:
                continue
            t = i / n if n else 1
            if ease == 'in':
                t = t * t
            elif ease == 'out':
                t = 1 - (1 - t) ** 2
            elif ease == 'fast':
                t = min(1.0, t * 5)
            pts.append(p)
            ws.append(w0 + (w1 - w0) * t)
    circles = [Point(p).buffer(max(w, 0.4) / 2, 20) for p, w in zip(pts, ws)]
    return unary_union([unary_union([a, b]).convex_hull for a, b in zip(circles, circles[1:])])


def edge_l(xb):
    return lambda y: xb + K * (100 - y)


def edge_r(xb):
    return lambda y: xb + SW + K * (100 - y)


def make_r(w=59, st=15, top_r=(6, 6), chamfer=0, in_r=0, notch='v'):
    """The arch R: stem, top, right leg, open at the bottom, notched on the right."""
    if chamfer:
        outer = Polygon([(0, chamfer), (chamfer, 0), (w - chamfer, 0), (w, chamfer), (w, 100), (0, 100)])
    else:
        rl, rr = top_r
        outer = unary_union([box(0, max(rl, rr), w, 100), box(rl, 0, w - rr, max(rl, rr)),
                             box(0, rl, rl, max(rl, rr)), box(w - rr, rr, w, max(rl, rr)),
                             Point(rl, rl).buffer(rl, 48), Point(w - rr, rr).buffer(rr, 48)])
    counter = box(st, st, w - st, 101)
    if in_r:
        counter = unary_union([box(st, st + in_r, w - st, 101), box(st + in_r, st, w - st - in_r, st + in_r),
                               Point(st + in_r, st + in_r).buffer(in_r, 32), Point(w - st - in_r, st + in_r).buffer(in_r, 32)])
    shape = outer.difference(counter)
    if notch == 'v':
        shape = shape.difference(Polygon([(w + 1, 37), (w - 8.5, 43), (w + 1, 49)]))
    elif notch == 'round':
        shape = shape.difference(Point(w + 2.5, 43).buffer(7.5, 32))
    elif notch == 'slot':  # a cut parallel to the strokes' lean
        shape = shape.difference(Polygon([(w + 1, 36), (w - 9, 41), (w - 9, 45.5), (w + 1, 50.5)]))
    return shape


def make_pen(tip, R=6, L=128, top='round', vent=False, faceted=False, slim_grip=True, clip=True):
    ang = math.atan(K)
    ux, uy = math.sin(ang), -math.cos(ang)
    vx, vy = math.cos(ang), math.sin(ang)

    def pt(t, s):
        return (tip[0] + ux * t + vx * s, tip[1] + uy * t + vy * s)

    def band(t0, t1, r0, r1):
        return Polygon([pt(t0, -r0), pt(t0, r0), pt(t1, r1), pt(t1, -r1)])

    nib_len = 19 if vent else 15
    nib = Polygon([pt(0, 0), pt(nib_len * 0.55, R * 0.95), pt(nib_len, R * 0.85), pt(nib_len, -R * 0.85), pt(nib_len * 0.55, -R * 0.95)]) if vent \
        else Polygon([pt(0, 0), pt(nib_len, R * 0.85), pt(nib_len, -R * 0.85)])
    nib = nib.difference(band(3, nib_len * 0.62, 0.6, 0.6))
    if vent:
        nib = nib.difference(Point(pt(nib_len * 0.66, 0)).buffer(1.6, 16))
    grip = band(nib_len + 2.5, 50, R * (0.8 if slim_grip else 1), R)
    if top == 'round':
        barrel = unary_union([band(53, L - R, R, R), Point(pt(L - R, 0)).buffer(R, 32)])
    elif top == 'chamfer':
        barrel = Polygon([pt(53, -R), pt(53, R), pt(L - R, R), pt(L, R * 0.25), pt(L, -R * 0.25), pt(L - R, -R)])
    else:  # 'taper': a dip-pen holder, thin at the end
        barrel = Polygon([pt(53, -R), pt(53, R), pt(L - 20, R * 0.9), pt(L, R * 0.42), pt(L, -R * 0.42), pt(L - 20, -R * 0.9)])
    body = unary_union([nib, grip, barrel])
    if top != 'taper' and clip:
        clip = unary_union([Polygon([pt(L - 38, R + 2.2), pt(L - 38, R + 4.2), pt(L - 9, R + 4.2), pt(L - 9, R + 2.2)]),
                            Polygon([pt(L - 15, R - 0.5), pt(L - 9, R - 0.5), pt(L - 9, R + 4.2), pt(L - 15, R + 4.2)])])
        clip = unary_union([clip, Point(pt(L - 38, R + 3.2)).buffer(1.0, 12)]) if not faceted else clip
        body = unary_union([body, clip])
    if faceted:
        body = body.difference(band(56, L - 12, 0.55, 0.55))
    return body


def dots(tip, shape='round', n=3, gap=6.5, r=1.9):
    out = []
    for i in range(n):
        c = (tip[0] - 7 - i * gap, tip[1] - 1)
        if shape == 'diamond':
            out.append(Polygon([(c[0], c[1] - r * 1.3), (c[0] + r * 1.3, c[1]), (c[0], c[1] + r * 1.3), (c[0] - r * 1.3, c[1])]))
        else:
            out.append(Point(c).buffer(r, 16))
    return unary_union(out)


def name(face, text, width, top=107, track=-0.01):
    g, _ = caps(face, text, 100, track)
    b = g.bounds
    k = width / (b[2] - b[0])
    g = affinity.scale(g, k, k, origin=(0, 0))
    b = g.bounds
    return affinity.translate(g, -b[0], top - b[1])


def assemble(R, M, pen, trail, word):
    full = [(R, 'r'), (M, 'm'), (pen, 'pen'), (trail, 'pen'), (word, 'word')]
    mark = [(R, 'r'), (M, 'm'), (pen, 'pen'), (trail, 'pen')]
    small = [(R, 'r'), (M, 'm')]
    return full, mark, small


# ---------------------------------------------------------------- A: the current redraw
def v_classic():
    return assemble(H.R, H.M, H.PEN, H.DOTS, H.WORD)


# ---------------------------------------------------------------- B: wing
def flame(xb, t, bow=3.0):
    """A brush stroke: flat at the baseline, tapering to a point up and to the right."""
    xl, xr = edge_l(xb), edge_r(xb)
    T = (xr(t) + 1.5, t - 2.5)
    left = cubic((xb, 100), (xl(72) - bow, 72), (xl(t + 18) - bow * 0.6, t + 18), T, 50)
    right = cubic(T, (xr(t + 26) + 0.5, t + 26), (xr(76) + bow * 0.4, 76), (xb + SW, 100), 50)
    return Polygon(left + right[1:]), T


def v_wing():
    R = make_r(top_r=(16, 7), notch='v')
    x1, x2, x3 = 77, 77 + SW + 9, 77 + 2 * (SW + 9)
    s1, T1 = flame(x1, 39)
    s2, _ = flame(x2, 28)
    tip = (53.5, 43)
    xl1 = edge_l(x1)
    wing = Polygon(quad(tip, (92, 47.5), T1, 50) + cubic(T1, (xl1(50) + 4, 50), (xl1(66), 66), (xl1(74), 74), 30)[1:]
                   + quad((xl1(74), 74), (82, 50), tip, 40)[1:])
    xl, xr = edge_l(x3), edge_r(x3)
    T3 = (xr(17) + 1.5, 14.5)
    Hk = (x3 - 38, 121.5)
    right = cubic(T3, (xr(45) + 0.5, 45), (xr(70) + 0.5, 70), (xr(84), 84), 40) + cubic((xr(84), 84), (xr(98) - 1, 100), (x3 + 10, 123.5), Hk, 60)[1:]
    left = cubic(Hk, (x3 - 6, 116.5), (xl(98) + 2, 101), (xl(86), 86), 60) + cubic((xl(86), 86), (xl(60) - 2.5, 60), (xl(32) - 1.5, 32), T3, 40)[1:]
    s3 = Polygon(right + left[1:])
    M = unary_union([unary_union([s1, wing]).buffer(0.6).buffer(-0.6), s2, s3])
    ptip = (x3 + 37, 120.5)
    pen = make_pen(ptip, R=6, top='round')
    return assemble(R, M, pen, dots(ptip), name(C800, 'Rahul Malkan', Hk[0] - 6, track=-0.03))


# ---------------------------------------------------------------- C: copperplate
def v_copper():
    R = make_r(top_r=(6, 6), notch='v')
    gap = 15
    xs = [77 + i * (SW + gap) for i in range(3)]
    tops = [39, 28, 17]
    cx = lambda i: (lambda y: xs[i] + SW / 2 + K * (100 - y))
    W, HL = 18, 3.0
    segs = []

    def shoulder(c, t, w0):
        # a thin rounded shoulder; the stroke swells on the way down, as a pointed pen does
        p0 = (c(t + 4) - 5, t + 4)
        top = (c(t + 7) + 1.2, t + 7)
        mid = (c(t + 30), t + 30)
        return [(cubic(p0, (c(t) - 2.5, t - 0.5), (c(t) + 4.5, t - 1), top, 30), w0, 7, 'in'),
                (line(top, mid, 30), 7, W, 'out'),
                (line(mid, (c(90), 90), 40), W, W, None)]

    for i in range(3):
        c, t = cx(i), tops[i]
        segs += shoulder(c, t, 5 if i == 0 else HL)
        if i < 2:
            n = cx(i + 1)
            a = (c(90), 90)
            b = (c(100) + 13, 96)
            nt = tops[i + 1]
            segs.append((cubic(a, (c(98) - 0.5, 98), (c(100) + 5, 104), b, 30), W, HL, None))
            segs.append((cubic(b, (b[0] + 9, b[1] - 14), (n(nt + 18) - 10, nt + 16), (n(nt + 4) - 5, nt + 4), 50), HL, HL, None))
        else:
            hk = (xs[2] - 36, 119.5)
            segs.append((cubic((c(90), 90), (c(101) - 1, 101), (xs[2] + 8, 123), hk, 70), W, 1.0, 'in'))
    M = vstroke(segs).buffer(0.9).buffer(-0.9)  # close pinholes where hairlines meet shoulders
    # the blade, cut finer: a long thin wedge from the notch to the first stroke
    tip = (53.5, 43)
    c0 = cx(0)
    top_l = (c0(39) - 1, 38.6)
    blade = Polygon(quad(tip, (82, 40.5), top_l, 30) + [(c0(50), 50), (c0(64) - W / 2 + 1, 64)] + quad((c0(64) - W / 2 + 1, 64), (84, 50), tip, 40)[1:])
    M = unary_union([M, blade])
    ptip = (xs[2] + 40, 120.5)
    pen = make_pen(ptip, R=4.6, L=132, top='taper', vent=True)
    return assemble(R, M, pen, dots(ptip, r=1.6), name(C500, 'Rahul Malkan', xs[2] - 36 - 6, track=0.0))


# ---------------------------------------------------------------- D: facet
def v_facet():
    R = make_r(chamfer=11, notch='slot')
    x1, x2, x3 = 77, 77 + SW + 9, 77 + 2 * (SW + 9)
    trend = lambda x: 52 - 0.40 * (x - 77)  # every stroke top is cut on this rising line

    def cut_stroke(xb):
        xl, xr = edge_l(xb), edge_r(xb)
        tall = Polygon([(xb, 100), (xb + SW, 100), (xr(-20), -20), (xl(-20), -20)])
        below = Polygon([(0, trend(0)), (400, trend(400)), (400, 200), (0, 200)])
        return tall.intersection(below)

    s1, s2 = cut_stroke(x1), cut_stroke(x2)
    xl1 = edge_l(x1)
    # S1's top-left corner sits on the trend line
    tl1 = min(s1.exterior.coords, key=lambda p: p[0] if p[1] < 60 else 1e9)
    tip = (53.5, 43)
    blade = Polygon([tip, tl1, (xl1(60), 60)])
    xl, xr = edge_l(x3), edge_r(x3)
    tall3 = Polygon([(xl(92), 92), (xr(92), 92), (xr(-20), -20), (xl(-20), -20)])
    s3 = tall3.intersection(Polygon([(0, trend(0)), (400, trend(400)), (400, 200), (0, 200)]))
    tail = Polygon([(xr(92), 92), (xr(100) - 4, 102), (x3 - 30, 121), (x3 - 16, 112), (xl(100) - 1, 100), (xl(92), 92)])
    M = unary_union([s1, blade, s2, s3, tail])
    ptip = (x3 + 37, 120.5)
    pen = make_pen(ptip, R=6, top='chamfer', faceted=True)
    return assemble(R, M, pen, dots(ptip, 'diamond'), name(C800, 'RAHUL MALKAN', x3 - 30 - 8, track=0.06))


# ---------------------------------------------------------------- E: soft
def v_soft():
    R = make_r(top_r=(18, 18), in_r=7, notch='round')
    x1, x2, x3 = 77, 77 + SW + 9, 77 + 2 * (SW + 9)
    h = SW / 2

    def rounded(xb, t):
        c = lambda y: xb + h + K * (100 - y)
        return LineString([(c(100 - h * 0.9), 100 - h * 0.9), (c(t + h), t + h)]).buffer(h, cap_style='round', quad_segs=24), c

    s1, c1 = rounded(x1, 39)
    s2, _ = rounded(x2, 28)
    c3 = lambda y: x3 + h + K * (100 - y)
    hook_pts = [(c3(17 + h), 17 + h)] + line((c3(17 + h), 17 + h), (c3(84), 84), 20)[1:] + cubic((c3(84), 84), (c3(100) - 1, 101), (x3 + 4, 113), (x3 - 22, 112), 50)[1:]
    s3 = LineString(hook_pts).buffer(h, cap_style='round', join_style='round', quad_segs=24)
    tip = (54, 43)
    cap_top = (c1(39 + h), 39)
    blade = Polygon(quad(tip, (90, 39.2), cap_top, 40) + [(c1(56), 56)] + quad((c1(68) - h + 1, 68), (84, 50), tip, 40)[1:])
    blade = blade.buffer(1.6, join_style='round').buffer(-1.6)
    M = unary_union([s1, s2, s3, blade])
    ptip = (x3 + 39, 120.5)
    pen = make_pen(ptip, R=6.4, top='round', slim_grip=False, clip=False).buffer(1.2).buffer(-1.2)
    return assemble(R, M, pen, dots(ptip, r=2.1), name(C700, 'Rahul Malkan', x3 - 22 - 16, track=-0.01))


VARIANTS = [
    ('a-classic', 'A. Classic', v_classic, 'The redraw you saw last: closest to the 2020 logo.'),
    ('b-wing', 'B. Wing', v_wing, 'Brush strokes that taper to a point, a swept wing out of the R, and a long hairline swash under the name.'),
    ('c-copperplate', 'C. Copperplate', v_copper, 'Thick downstrokes joined by fine hairlines, like a cursive m written with a dip pen. The pen becomes a dip pen.'),
    ('d-facet', 'D. Facet', v_facet, 'Cut geometry. The three stroke tops sit on one rising trend line, the R is chamfered, the tail is a sharp kick.'),
    ('e-soft', 'E. Soft', v_soft, 'Everything rounded: friendlier, made for app icons and stickers.'),
]

WAYS = [('paper', 'Petrol R, ink M'), ('paper-ink-r', 'Ink R, petrol M'), ('petrol', 'Lime R, white M'),
        ('petrol-lime-m', 'White R, lime M'), ('ink', 'Lime R, white M on ink'), ('lime', 'Petrol R, ink M on lime')]


def horizontal(mark):
    mb = bounds(mark)
    g, _ = caps(C800, 'Rahul Malkan', 50, -0.035)
    gb = g.bounds
    g = affinity.translate(g, mb[2] + 22 - gb[0], 50 - (gb[1] + gb[3]) / 2)
    return mark + [(g, 'word')]


def write(path, text):
    os.makedirs(os.path.dirname(path), exist_ok=True)
    with open(path, 'w', encoding='utf8') as f:
        f.write(text)


def build():
    for slug, _, fn, _ in VARIANTS:
        full, mark, small = fn()
        d = os.path.join(OUT, slug)
        hz = horizontal(mark)
        for way, _ in WAYS:
            write(os.path.join(d, f'logo-{way}.svg'), H.svg(full, way))
            write(os.path.join(d, f'mark-{way}.svg'), H.svg(mark, way))
            write(os.path.join(d, f'horizontal-{way}.svg'), H.svg(hz, way))
        for way in ('petrol', 'paper', 'ink'):
            write(os.path.join(d, f'avatar-{way}.svg'), H.svg(mark, way, size=512, shape='circle', frac=0.72))
        write(os.path.join(d, 'app-icon.svg'), H.svg(mark, 'petrol', size=512, frac=0.7))
        write(os.path.join(d, 'favicon.svg'), H.svg(small, 'petrol', size=64, frac=0.84))
        print('built', slug, [round(v, 1) for v in bounds(full)])
    write(os.path.join(OUT, 'variants.html'), sheet())


def sheet():
    blocks = []
    for slug, title, _, idea in VARIANTS:
        tiles = ''.join(f'<figure><div class="tile" style="background:{H.COLOURWAYS[w][0]}"><img src="{slug}/logo-{w}.svg"></div>'
                        f'<figcaption>{label}</figcaption></figure>' for w, label in WAYS)
        blocks.append(f'''
<section>
  <header><h2>{title}</h2><p>{idea}</p></header>
  <div class="hero"><img src="{slug}/logo-paper.svg"></div>
  <div class="grid">{tiles}</div>
  <div class="foot">
    <div class="nav"><img src="{slug}/horizontal-paper.svg"><span>Courses</span><span>Live batches</span><span>About</span><b>Explore courses</b></div>
    <div class="icons"><img src="{slug}/avatar-petrol.svg" width="96"><img src="{slug}/avatar-paper.svg" width="96"><img src="{slug}/avatar-ink.svg" width="96"><img src="{slug}/favicon.svg" width="32"><img src="{slug}/favicon.svg" width="16"></div>
  </div>
</section>''')
    return f'''<!doctype html><html><head><meta charset="utf-8"><title>Rahul Malkan logo: five takes</title>
<style>
@font-face{{font-family:Cab;src:url(../../public/fonts/cabinet-800.woff2)}}
@font-face{{font-family:Sat;src:url(../../public/fonts/satoshi-500.woff2)}}
body{{margin:0;background:#16161B;color:#F2F2EE;font:15px/1.5 Sat,system-ui;padding:44px}}
h1{{font:800 40px/1 Cab;letter-spacing:-.03em;margin:0 0 6px}} .lead{{color:#9a9aa3;margin:0 0 30px}}
section{{background:#1E1E24;border-radius:22px;padding:26px;margin-bottom:26px}}
header{{display:flex;gap:22px;align-items:baseline;margin-bottom:16px}} h2{{font:800 26px/1 Cab;margin:0;min-width:210px}} header p{{margin:0;color:#b9b9c1}}
.hero{{background:#F2F2EE;border-radius:16px;height:330px;display:grid;place-items:center;margin-bottom:12px}} .hero img{{height:260px}}
.grid{{display:grid;grid-template-columns:repeat(6,1fr);gap:10px}} figure{{margin:0}}
.tile{{border-radius:12px;height:150px;display:grid;place-items:center}} .tile img{{width:78%}}
figcaption{{font-size:12.5px;color:#9a9aa3;margin-top:6px}}
.foot{{display:grid;grid-template-columns:1fr auto;gap:12px;margin-top:12px;align-items:center}}
.nav{{background:#F2F2EE;border-radius:999px;height:64px;display:flex;align-items:center;gap:26px;padding:0 12px 0 20px;color:#0C0C10;font:600 15px Sat}}
.nav img{{height:38px;margin-right:auto}} .nav b{{background:#0B4F5E;color:#fff;border-radius:999px;padding:10px 18px;font:700 14px Sat}}
.icons{{display:flex;gap:14px;align-items:center}}
</style></head><body>
<h1>Rahul Malkan logo: five takes on the same design</h1><p class="lead">Same parts as the 2020 logo: arch R with notch, blade, three rising strokes, hook, pen, name. Different curves.</p>
{''.join(blocks)}
</body></html>
'''


if __name__ == '__main__':
    build()


# ---------------------------------------------------------------- the chosen logo, into the site
CHOSEN = 'b-wing'  # Wing, petrol R + ink M on paper; lime R + white M on petrol (user's pick, 2026-12-22)


def export_site():
    import shutil
    from concepts import d_of
    fn = dict((s, f) for s, _, f, _ in VARIANTS)[CHOSEN]
    full, mark, small = fn()
    R_, M_, pen_, trail_ = (g for g, _ in mark)
    x0, y0, x1, y1 = bounds(mark)
    p = 1
    vb = f'{x0 - p:.2f} {y0 - p:.2f} {x1 - x0 + 2 * p:.2f} {y1 - y0 + 2 * p:.2f}'
    ts = os.path.join(H.ROOT if hasattr(H, 'ROOT') else os.path.dirname(H.HERE), 'src', 'components', 'logoPaths.ts')
    with open(ts, 'w', encoding='utf8') as f:
        f.write('// Generated by brand/heritage_variants.py (export_site). Do not edit by hand.\n')
        f.write(f"export const LOGO_VIEWBOX = '{vb}';\n")
        f.write(f"export const LOGO_R = '{d_of(R_)}';\n")
        f.write(f"export const LOGO_M = '{d_of(M_)}';\n")
        f.write(f"export const LOGO_PEN = '{d_of(unary_union([pen_, trail_]))}';\n")
    root = os.path.dirname(H.HERE)
    pub = os.path.join(root, 'public')
    src = os.path.join(OUT, CHOSEN)
    shutil.copy(os.path.join(src, 'favicon.svg'), os.path.join(pub, 'favicon.svg'))
    os.makedirs(os.path.join(pub, 'brand'), exist_ok=True)
    for n in ['logo-paper.svg', 'logo-petrol.svg', 'horizontal-paper.svg', 'horizontal-petrol.svg', 'app-icon.svg', 'avatar-petrol.svg']:
        shutil.copy(os.path.join(src, n), os.path.join(pub, 'brand', n))
    print('site files written from', CHOSEN)


if __name__ == '__main__' and '--site' in sys.argv:
    export_site()
