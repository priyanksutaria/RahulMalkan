"""The 2020 Rahul Malkan logo, redrawn as clean vectors in the new colours.

Same design as the old one (brand/legacy/): the arch R with a notch, the
blade that leaves the notch into the M, three slanted strokes that rise left
to right (the last one hooks under), the pen, its ink trail, and the name
underneath. Only the drawing is cleaned up and the colours are new.

Run:  python brand/heritage.py   (from rahulmalkan-web/)
Writes brand/heritage/*.svg and brand/heritage/index.html. Not wired into the site.
"""
import math
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from concepts import C700, C800, INK, PAPER, BRAND, HI, bounds, caps, d_of, quad  # noqa: E402
from shapely import affinity  # noqa: E402
from shapely.geometry import Point, Polygon, box  # noqa: E402
from shapely.ops import unary_union  # noqa: E402

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, 'heritage')

# Units: the R is 100 tall, top at y=0, baseline y=100, y runs down.
K = 0.42      # slant of the M strokes (dx per dy), the old logo's lean
SW = 19       # stroke width, measured across x


def rounded_top_box(x0, y0, x1, y1, r):
    core = unary_union([box(x0, y0 + r, x1, y1), box(x0 + r, y0, x1 - r, y0 + r)])
    return unary_union([core, Point(x0 + r, y0 + r).buffer(r, 32), Point(x1 - r, y0 + r).buffer(r, 32)])


def letter_r():
    w, st = 59, 15
    outer = rounded_top_box(0, 0, w, 100, 6)
    counter = box(st, st, w - st, 101)
    notch = Polygon([(w + 1, 37), (w - 8.5, 43), (w + 1, 49)])
    return outer.difference(counter).difference(notch)


def stroke(xb, ytop, flag=0.0):
    """A slanted M stroke from the baseline up to ytop. flag adds the pointed
    top-left serif the old strokes have."""
    shift = K * (100 - ytop)
    p = Polygon([(xb, 100), (xb + SW, 100), (xb + SW + shift, ytop), (xb + shift, ytop)])
    if flag:
        # Pointed spur: straight top running left, a lightly hollowed underside
        # back to the stroke. Crisp, like the old logo's stroke tops.
        xl = lambda y: xb + K * (100 - y)
        tl = (xl(ytop), ytop)
        y_join = ytop + 18
        tip = (tl[0] - flag, ytop + 0.5)
        under = quad((xl(y_join), y_join), (xl(y_join) - 2, ytop + 5), tip, 30)
        p = unary_union([p, Polygon([tl, *under])])
    return p


def letter_m():
    # Stroke 1 carries the blade that leaves the R's notch.
    s1x, s1t = 77, 39
    s1 = stroke(s1x, s1t)
    tl = (s1x + K * (100 - s1t), s1t)
    yj = 70
    xj = s1x + K * (100 - yj)
    tip = (53.5, 43)
    xl1 = lambda y: s1x + K * (100 - y)
    blade = Polygon([tip, (tl[0] + 2, s1t), *quad((xj, yj), (83, 48), tip, 40)[:-1]])
    s2 = stroke(s1x + SW + 9, 28, flag=12)
    # Stroke 3: tallest, hooks under to the left at the bottom.
    x3, t3 = s1x + 2 * (SW + 9), 17
    xl = lambda y: x3 + K * (100 - y)
    xr = lambda y: x3 + SW + K * (100 - y)
    tip3 = (x3 - 20, 119)
    outer = quad((xr(76), 76), (xr(112) - 3, 114), tip3, 50)
    inner = quad(tip3, (xl(99), 99), (xl(80), 80), 50)
    body = Polygon([(xl(t3), t3), (xr(t3), t3), *outer, *inner[1:]])
    top3 = stroke(x3, t3, flag=12).intersection(box(-1, -1, 400, t3 + 24))
    s3 = unary_union([body, top3])
    return unary_union([s1, blade, s2, s3]), x3


def pen(x3):
    """The pen, leaning with the strokes, nib down near the hook."""
    tip = (x3 + 37, 121)
    ang = math.atan(K)  # lean from vertical
    ux, uy = math.sin(ang), -math.cos(ang)  # along the pen, tip to top
    vx, vy = math.cos(ang), math.sin(ang)   # across the pen
    L, R = 128, 6

    def pt(t, s):
        return (tip[0] + ux * t + vx * s, tip[1] + uy * t + vy * s)

    def band(t0, t1, r0=R, r1=R):
        return Polygon([pt(t0, -r0), pt(t0, r0), pt(t1, r1), pt(t1, -r1)])

    nib = Polygon([pt(0, 0), pt(15, R * 0.85), pt(15, -R * 0.85)])
    slit = band(3, 13, 0.7, 0.7)
    grip = band(17.5, 50, R * 0.85, R)
    barrel = band(53, L - R)
    top = Point(pt(L - R, 0)).buffer(R, 32)
    clip = unary_union([Polygon([pt(L - 38, R + 2.2), pt(L - 38, R + 4.2), pt(L - 9, R + 4.2), pt(L - 9, R + 2.2)]),
                        Polygon([pt(L - 15, R - 0.5), pt(L - 9, R - 0.5), pt(L - 9, R + 4.2), pt(L - 15, R + 4.2)]),
                        Point(pt(L - 38, R + 3.2)).buffer(1.0, 12)])
    body = unary_union([nib.difference(slit), grip, barrel, top, clip])
    dots = unary_union([Point(tip[0] - 7 - i * 6.5, tip[1] - 1).buffer(1.9, 16) for i in range(3)])
    return body, dots


def name_under(width):
    g, _ = caps(C700, 'Rahul Malkan', 100, -0.01)
    b = g.bounds
    k = width / (b[2] - b[0])
    g = affinity.scale(g, k, k, origin=(0, 0))
    b = g.bounds
    return affinity.translate(g, -b[0], 107 - b[1]), (b[3] - b[1])


R = letter_r()
M, X3 = letter_m()
PEN, DOTS = pen(X3)
WORD, WORD_H = name_under(X3 - 22)

FULL = [(R, 'r'), (M, 'm'), (PEN, 'pen'), (DOTS, 'pen'), (WORD, 'word')]
MARK = [(R, 'r'), (M, 'm'), (PEN, 'pen'), (DOTS, 'pen')]
SMALL = [(R, 'r'), (M, 'm')]  # favicon sizes: the pen drops out below ~48px

COLOURWAYS = {
    # name: background, R, M, pen, word
    'paper': (PAPER, BRAND, INK, INK, BRAND),
    'paper-ink-r': (PAPER, INK, BRAND, BRAND, INK),
    'petrol': (BRAND, HI, PAPER, PAPER, HI),
    'petrol-lime-m': (BRAND, PAPER, HI, HI, PAPER),
    'ink': (INK, HI, PAPER, PAPER, PAPER),
    'lime': (HI, BRAND, INK, INK, INK),
}


def svg(items, way, pad=8, size=None, shape=None, frac=0.66):
    bg, r, m, p, w = COLOURWAYS[way]
    col = {'r': r, 'm': m, 'pen': p, 'word': w}
    body = ''.join(f'<path fill="{col[role]}" d="{d_of(g)}"/>' for g, role in items)
    x0, y0, x1, y1 = bounds(items)
    if size:
        cw, ch = x1 - x0, y1 - y0
        k = size * frac / max(cw, ch)
        dx, dy = size / 2 - (x0 + cw / 2) * k, size / 2 - (y0 + ch / 2) * k
        base = (f'<circle cx="{size/2}" cy="{size/2}" r="{size/2}" fill="{bg}"/>' if shape == 'circle'
                else f'<rect width="{size}" height="{size}" rx="{size*0.225:.1f}" fill="{bg}"/>')
        return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {size} {size}" role="img" aria-label="Rahul Malkan">'
                f'{base}<g transform="translate({dx:.2f} {dy:.2f}) scale({k:.4f})">{body}</g></svg>\n')
    return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{x0-pad:.2f} {y0-pad:.2f} {x1-x0+2*pad:.2f} {y1-y0+2*pad:.2f}" '
            f'role="img" aria-label="Rahul Malkan">{body}</svg>\n')


def horizontal(word_ratio=0.5):
    """Mark with the name set to its right, for the site nav."""
    mb = bounds(MARK)
    g, _ = caps(C800, 'Rahul Malkan', 100 * word_ratio, -0.035)
    gb = g.bounds
    g = affinity.translate(g, mb[2] + 22 - gb[0], 50 - (gb[1] + gb[3]) / 2)
    return MARK + [(g, 'word')]


def write(name, text):
    os.makedirs(OUT, exist_ok=True)
    with open(os.path.join(OUT, name), 'w', encoding='utf8') as f:
        f.write(text)


def build():
    hz = horizontal()
    for way in COLOURWAYS:
        write(f'logo-{way}.svg', svg(FULL, way))
        write(f'mark-{way}.svg', svg(MARK, way))
        write(f'horizontal-{way}.svg', svg(hz, way))
    write('avatar-petrol.svg', svg(MARK, 'petrol', size=512, shape='circle', frac=0.72))
    write('avatar-paper.svg', svg(MARK, 'paper', size=512, shape='circle', frac=0.72))
    write('avatar-ink.svg', svg(MARK, 'ink', size=512, shape='circle', frac=0.72))
    write('app-icon.svg', svg(MARK, 'petrol', size=512, frac=0.7))
    write('favicon.svg', svg(SMALL, 'petrol', size=64, frac=0.84))
    write('mark-small-petrol.svg', svg(SMALL, 'petrol'))
    write('index.html', sheet())
    print('bounds', [round(v, 1) for v in bounds(FULL)])


def sheet():
    ways = [('paper', 'Paper: petrol R, ink M'), ('paper-ink-r', 'Paper: ink R, petrol M'), ('petrol', 'Petrol: lime R, white M'),
            ('petrol-lime-m', 'Petrol: white R, lime M'), ('ink', 'Ink: lime R, white M'), ('lime', 'Lime: petrol R, ink M')]
    cells = ''.join(f'<figure><div class="tile" style="background:{COLOURWAYS[w][0]}"><img src="logo-{w}.svg"></div>'
                    f'<figcaption>{label}</figcaption></figure>' for w, label in ways)
    hz = ''.join(f'<div class="bar" style="background:{COLOURWAYS[w][0]}"><img src="horizontal-{w}.svg"></div>' for w in ('paper', 'petrol', 'ink'))
    return f'''<!doctype html><html><head><meta charset="utf-8"><title>Rahul Malkan logo, redrawn</title>
<style>
@font-face{{font-family:Cab;src:url(../../public/fonts/cabinet-800.woff2)}}
@font-face{{font-family:Sat;src:url(../../public/fonts/satoshi-500.woff2)}}
body{{margin:0;background:#16161B;color:#F2F2EE;font:15px/1.5 Sat,system-ui;padding:44px}}
h1{{font:800 40px/1 Cab;letter-spacing:-.03em;margin:0 0 6px}} h2{{font:800 22px Cab;margin:38px 0 14px}} p{{color:#9a9aa3;margin:0}}
.then{{display:grid;grid-template-columns:260px 1fr;gap:18px;margin-top:26px}}
.old{{background:#fff;border-radius:16px;display:grid;place-items:center;height:300px}} .old img{{width:200px;image-rendering:auto}}
.hero{{background:#F2F2EE;border-radius:16px;display:grid;place-items:center;height:300px}} .hero img{{height:230px}}
.grid{{display:grid;grid-template-columns:repeat(3,1fr);gap:14px}} figure{{margin:0}}
.tile{{border-radius:14px;height:250px;display:grid;place-items:center}} .tile img{{height:180px}}
figcaption{{font-size:13px;color:#9a9aa3;margin-top:8px}}
.bars{{display:grid;grid-template-columns:repeat(3,1fr);gap:14px}} .bar{{border-radius:14px;height:120px;display:grid;place-items:center}} .bar img{{height:44px}}
.icons{{display:flex;gap:22px;align-items:center;background:#1E1E24;border-radius:16px;padding:22px}} .icons img{{display:block}}
.nav{{background:#F2F2EE;border-radius:999px;height:64px;display:flex;align-items:center;justify-content:space-between;padding:0 14px 0 20px;margin-top:14px;color:#0C0C10;font:600 15px Sat}}
.nav img{{height:38px}} .nav span{{margin-left:26px}} .nav b{{background:#0B4F5E;color:#fff;border-radius:999px;padding:10px 18px;font:700 14px Sat}}
</style></head><body>
<h1>The old logo, redrawn in the new colours</h1><p>Same design. Clean vectors, the site's petrol, lime and ink.</p>
<div class="then"><div class="old"><img src="../legacy/rahulmalkan-logo-2024.png"></div><div class="hero"><img src="logo-paper.svg"></div></div>
<h2>Colourways</h2><div class="grid">{cells}</div>
<h2>For the nav: name beside the mark</h2><div class="bars">{hz}</div>
<div class="nav"><img src="horizontal-paper.svg"><div><span>Courses</span><span>Live batches</span><span>Free library</span><span>About</span></div><b>Explore courses</b></div>
<h2>Profile picture, app icon, favicon</h2>
<div class="icons"><img src="avatar-petrol.svg" width="150"><img src="avatar-paper.svg" width="150"><img src="avatar-ink.svg" width="150">
<img src="app-icon.svg" width="120"><img src="avatar-petrol.svg" width="44"><img src="favicon.svg" width="32"><img src="favicon.svg" width="16"></div>
</body></html>
'''


if __name__ == '__main__':
    build()
