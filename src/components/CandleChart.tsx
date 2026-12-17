import { useEffect, useRef } from 'react';

type C = { o: number; h: number; l: number; c: number };

/**
 * A live candlestick chart drawn on canvas: a new candle every `every` ms, the
 * last one flickering as if trading, a moving average, and a crosshair that
 * follows the pointer. Freezes for reduced motion and while off screen.
 */
type Tone = 'paper' | 'brand' | 'ink';
const TONES: Record<Tone, { edge: string; up: string; dn: string; grid: string; hot: string; ma: string; cross: string }> = {
  paper: { edge: 'rgba(12,12,16,.4)', up: '#F2F2EE', dn: 'rgba(12,12,16,.18)', grid: 'rgba(12,12,16,.07)', hot: 'BRAND', ma: 'BRAND/.55', cross: 'rgba(12,12,16,.35)' },
  brand: { edge: 'rgba(255,255,255,.55)', up: 'BRAND', dn: 'rgba(255,255,255,.3)', grid: 'rgba(255,255,255,.1)', hot: '#E1FF3C', ma: 'rgba(225,255,60,.6)', cross: 'rgba(255,255,255,.5)' },
  ink: { edge: 'rgba(255,255,255,.35)', up: '#0C0C10', dn: 'rgba(255,255,255,.16)', grid: 'rgba(255,255,255,.06)', hot: '#E1FF3C', ma: 'rgba(225,255,60,.55)', cross: 'rgba(255,255,255,.4)' },
};

export default function CandleChart({ count = 26, every = 1100, tone = 'paper', className }: { count?: number; every?: number; tone?: Tone; className?: string }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const cv = ref.current!;
    const ctx = cv.getContext('2d')!;
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    let seed = 7;
    const rnd = () => ((seed = (seed * 1103515245 + 12345) % 2147483648) / 2147483648);

    const make = (o: number): C => {
      const c = o + 2.4 + (rnd() - 0.46) * 9;
      return { o, c, h: Math.max(o, c) + 0.6 + rnd() * 3, l: Math.min(o, c) - 0.6 - rnd() * 3 };
    };
    const data: C[] = [];
    let p = 100;
    for (let i = 0; i < count + 1; i++) { const k = make(p); data.push(k); p = k.c; }

    let W = 0, H = 0, dpr = 1;
    const size = () => {
      const r = cv.getBoundingClientRect();
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      W = r.width; H = r.height;
      cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    size();
    const ro = new ResizeObserver(size); ro.observe(cv);

    let lo = 0, hi = 1, born = performance.now(), last = born, raf = 0, visible = true;
    let px = -1, py = -1;
    const onMove = (e: PointerEvent) => {
      const r = cv.getBoundingClientRect();
      const x = e.clientX - r.left, y = e.clientY - r.top;
      if (x >= 0 && y >= 0 && x <= r.width && y <= r.height) { px = x; py = y; } else { px = -1; }
    };
    window.addEventListener('pointermove', onMove, { passive: true });

    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible && !raf) raf = requestAnimationFrame(frame); });
    io.observe(cv);

    // 'BRAND' stands for the site's --color-brand, read live so the colour lives in one place.
    const brand = getComputedStyle(document.documentElement).getPropertyValue('--color-brand').trim() || '#000';
    const hex = (a: number) => brand + Math.round(a * 255).toString(16).padStart(2, '0');
    const res = (v: string) => (v === 'BRAND' ? brand : v.startsWith('BRAND/') ? hex(parseFloat(v.slice(6))) : v);
    const T = Object.fromEntries(Object.entries(TONES[tone]).map(([k, v]) => [k, res(v)])) as (typeof TONES)[Tone];
    const { edge, grid } = T;
    const upFill = T.up, dnFill = T.dn;

    function frame(now: number) {
      raf = 0;
      if (!visible) return;
      // live flicker on the forming candle
      const f = data[data.length - 1];
      if (!reduce) {
        f.c += (rnd() - 0.45) * 0.9;
        f.h = Math.max(f.h, f.c); f.l = Math.min(f.l, f.c);
        if (now - last > every) { last = now; const k = make(f.c); data.push(k); if (data.length > count + 2) data.shift(); }
      }
      const t = reduce ? 1 : Math.min(1, (now - last) / every); // slide progress
      const vis = data.slice(-count - 1);
      const tLo = Math.min(...vis.map((d) => d.l)), tHi = Math.max(...vis.map((d) => d.h));
      lo += (tLo - lo) * (lo === 0 ? 1 : 0.08); hi += (tHi - hi) * (hi === 1 ? 1 : 0.08);
      const pad = (hi - lo) * 0.08;
      const Y = (v: number) => H - ((v - (lo - pad)) / (hi - lo + pad * 2)) * H;
      const step = W / count;
      const shift = (1 - easeOut(t)) * step;
      const bw = Math.max(4, step * 0.56);

      ctx.clearRect(0, 0, W, H);
      ctx.strokeStyle = grid; ctx.lineWidth = 1;
      for (let g = 1; g < 5; g++) { const gy = Math.round((H / 5) * g) + 0.5; ctx.beginPath(); ctx.moveTo(0, gy); ctx.lineTo(W, gy); ctx.stroke(); }

      // moving average
      ctx.beginPath();
      vis.forEach((_, i) => {
        const w = vis.slice(Math.max(0, i - 4), i + 1);
        const avg = w.reduce((s, d) => s + d.c, 0) / w.length;
        const x = i * step - step / 2 + shift;
        i ? ctx.lineTo(x, Y(avg)) : ctx.moveTo(x, Y(avg));
      });
      ctx.strokeStyle = T.ma; ctx.lineWidth = 2; ctx.setLineDash([2, 6]); ctx.lineCap = 'round'; ctx.stroke(); ctx.setLineDash([]);

      vis.forEach((d, i) => {
        const x = i * step - step / 2 + shift;
        const hot = i >= vis.length - 3, up = d.c >= d.o;
        const e = hot ? T.hot : edge;
        ctx.strokeStyle = e; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(Math.round(x) + 0.5, Y(d.h)); ctx.lineTo(Math.round(x) + 0.5, Y(d.l)); ctx.stroke();
        const top = Y(Math.max(d.o, d.c)), bh = Math.max(3, Math.abs(Y(d.o) - Y(d.c)));
        ctx.fillStyle = hot ? T.hot : up ? upFill : dnFill;
        roundRect(ctx, x - bw / 2, top, bw, bh, 3); ctx.fill(); ctx.stroke();
      });

      // last price line + label
      const lp = Y(f.c);
      ctx.strokeStyle = T.hot; ctx.setLineDash([4, 5]); ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.moveTo(0, lp); ctx.lineTo(W, lp); ctx.stroke(); ctx.setLineDash([]);

      // crosshair
      if (px >= 0) {
        ctx.strokeStyle = T.cross; ctx.lineWidth = 1; ctx.setLineDash([3, 4]);
        ctx.beginPath(); ctx.moveTo(px, 0); ctx.lineTo(px, H); ctx.moveTo(0, py); ctx.lineTo(W, py); ctx.stroke(); ctx.setLineDash([]);
      }
      if (!reduce) raf = requestAnimationFrame(frame);
    }
    raf = requestAnimationFrame(frame);

    return () => { cancelAnimationFrame(raf); ro.disconnect(); io.disconnect(); window.removeEventListener('pointermove', onMove); };
  }, [count, every, tone]);

  return <canvas ref={ref} className={className} aria-hidden="true" style={{ width: '100%', height: '100%', display: 'block' }} />;
}

const easeOut = (t: number) => 1 - Math.pow(1 - t, 3);

function roundRect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  const rr = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rr, y);
  ctx.arcTo(x + w, y, x + w, y + h, rr);
  ctx.arcTo(x + w, y + h, x, y + h, rr);
  ctx.arcTo(x, y + h, x, y, rr);
  ctx.arcTo(x, y, x + w, y, rr);
  ctx.closePath();
}
