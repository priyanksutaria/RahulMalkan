import { motion, type MotionValue, useReducedMotion, useTransform } from 'motion/react';
import { bookCode, bookTone, coverLine, type Item, shade, thickness } from './data';

/** Where each book sits in the pile: offset on the desk, turn, and which way it slides when pointed at. */
const LAY = [
  { x: -6, y: 10, r: 4 },
  { x: 18, y: -8, r: -7 },
  { x: -20, y: 4, r: 9 },
  { x: 12, y: 14, r: -3 },
  { x: -10, y: -12, r: 6 },
  { x: 6, y: 6, r: -10 },
];

type Props = { books: Item[]; progress: MotionValue<number>; rx: MotionValue<number>; rz: MotionValue<number>; w?: number; delay?: number };

/**
 * Text books lying in a pile on the desk, built from CSS boxes.
 * The pile follows the pointer (rx, rz) and comes apart as the hero scrolls away.
 */
export default function BookPile({ books, progress, rx, rz, w = 236, delay = 0 }: Props) {
  const reduce = useReducedMotion();
  const tf = useTransform([rx, rz], ([a, b]) => `rotateX(${a}deg) rotateZ(${b}deg)`);
  const L = Math.round(w * 1.34);
  let z = 0;
  const placed = books.slice(0, LAY.length).map((b, i) => {
    const t = Math.max(18, Math.round(thickness(b) * 0.62 * (w / 236)));
    const at = z;
    z += t;
    return { b, t, at, i };
  });

  return (
    <div className="fl-scene pointer-events-auto absolute inset-0" aria-hidden="true">
      <motion.div className="fl-3d absolute left-1/2 top-[54%]" style={{ transform: tf }}>
        {/* contact shadow on the desk */}
        <div className="absolute" style={{ width: w * 1.7, height: L * 1.5, left: -w * 0.85, top: -L * 0.62, background: 'radial-gradient(closest-side, rgba(2,14,18,.6), rgba(2,14,18,.28) 55%, transparent)', transform: 'translateZ(0px)' }} />
        {placed.map(({ b, t, at, i }) => (
          <PileBook key={b.href} b={b} t={t} at={at} i={i} w={w} l={L} progress={progress} reduce={!!reduce} delay={delay} />
        ))}
      </motion.div>
    </div>
  );
}

function PileBook({ b, t, at, i, w, l, progress, reduce, delay }: { b: Item; t: number; at: number; i: number; w: number; l: number; progress: MotionValue<number>; reduce: boolean; delay: number }) {
  const s = LAY[i];
  const c = bookTone(b);
  const dir = i % 2 ? 1 : -1;
  // depth on scroll: the pile lifts apart, each book a little more than the one under it
  const tf = useTransform(progress, (p) => {
    const q = reduce ? 0 : p;
    return `translate3d(${s.x + q * dir * 26 * i}px, ${s.y + q * 18 * i}px, ${at + q * i * 74}px) rotateZ(${s.r + q * dir * (8 + i * 3)}deg)`;
  });
  const edge = shade(c.bg, 22);

  return (
    <motion.div
      className="fl-3d absolute"
      style={{ width: w, height: l, left: -w / 2, top: -l / 2 }}
      // transform only: opacity on a 3D box would flatten it while it animates
      initial={reduce ? false : { z: 900 + i * 140 }}
      animate={{ z: 0 }}
      transition={{ delay: delay + 0.35 + i * 0.11, duration: 1.1, ease: [0.16, 1, 0.3, 1] }}
    >
      <motion.div className="fl-3d absolute inset-0" style={{ transform: tf }}>
        <div className="fl-pile-book fl-3d absolute inset-0">
          {/* cover, facing up */}
          <div className="fl-face overflow-hidden rounded-[3px]" style={{ width: w, height: l, transform: `translateZ(${t}px)`, background: c.bg, color: c.fg, boxShadow: `inset 0 0 0 1px ${shade(c.bg, 8)}` }}>
            <div className="absolute inset-y-0 left-0 w-[7%]" style={{ background: edge, opacity: 0.55 }} />
            <div className="flex h-full flex-col pb-[9%] pl-[15%] pr-[9%] pt-[10%]">
              <span className="font-mono uppercase tracking-[.08em] opacity-70" style={{ fontSize: w * 0.048 }}>{b.exam}</span>
              <span className="d mt-auto" style={{ fontSize: w * (bookCode(b.title).length > 2 ? 0.26 : 0.34) }}>{bookCode(b.title)}</span>
              <span className="mt-2 font-bold leading-tight opacity-80" style={{ fontSize: w * 0.058 }}>{coverLine(b)}</span>
              <span className="mt-[10%] block h-[3px] w-[38%]" style={{ background: c.acc }} />
              <span className="mt-2 font-bold" style={{ fontSize: w * 0.05 }}>Prof. Rahul Malkan</span>
            </div>
          </div>
          {/* spine, facing the front of the desk */}
          <div className="fl-face flex items-center justify-between gap-3 px-[6%]" style={{ width: w, height: t, top: l - t, transformOrigin: 'bottom', transform: 'rotateX(-90deg)', background: edge, color: c.fg }}>
            <span className="d" style={{ fontSize: Math.min(t * 0.62, 26) }}>{bookCode(b.title)}</span>
            <span className="truncate font-bold opacity-80" style={{ fontSize: Math.min(t * 0.36, 13) }}>{coverLine(b)}</span>
          </div>
          {/* page block on the left edge */}
          <div className="fl-face fl-pages-flat" style={{ width: t, height: l, transformOrigin: 'left', transform: 'rotateY(-90deg)', ['--board' as string]: edge }} />
        </div>
      </motion.div>
    </motion.div>
  );
}
