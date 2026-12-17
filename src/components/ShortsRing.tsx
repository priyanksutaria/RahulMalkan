import { HandGrabbingIcon, PlayIcon } from '@phosphor-icons/react';
import { motion, type MotionValue, useAnimationFrame, useInView, useMotionValue, useReducedMotion, useScroll, useTransform } from 'motion/react';
import { useEffect, useRef, useState } from 'react';
import { VIDEOS, ytThumb, ytUrl } from '../data/catalog';

const N = VIDEOS.length;
const STEP = 360 / N;

function useSmall() {
  const [s, setS] = useState(() => typeof window !== 'undefined' && window.innerWidth < 768);
  useEffect(() => {
    const m = matchMedia('(max-width: 767px)');
    const f = () => setS(m.matches);
    m.addEventListener('change', f);
    return () => m.removeEventListener('change', f);
  }, []);
  return s;
}

/** His Shorts on a 3D ring: turns slowly, follows the scroll, and can be dragged. */
export default function ShortsRing() {
  const host = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const small = useSmall();
  const W = small ? 170 : 230, H = W * (16 / 9), R = small ? 250 : 380;

  const seen = useInView(host, { margin: '200px 0px' });
  const { scrollYProgress } = useScroll({ target: host, offset: ['start end', 'end start'] });
  const rot = useMotionValue(0);
  const auto = useRef(0), drag = useRef(0), hover = useRef(false);
  const press = useRef<{ x: number; d: number; moved: boolean } | null>(null);
  const [front, setFront] = useState(0);

  useAnimationFrame((_, dt) => {
    if (!seen) return;
    if (!reduce && !hover.current && !press.current) auto.current -= dt * 0.006;
    const r = auto.current + drag.current + (reduce ? 0 : scrollYProgress.get() * -140);
    rot.set(r);
    const f = ((Math.round(-r / STEP) % N) + N) % N;
    if (f !== front) setFront(f);
  });

  const v = VIDEOS[front];
  return (
    <div className="flex flex-col items-center gap-8">
      <div
        ref={host}
        className="orbit-stage relative w-full cursor-grab touch-pan-y select-none active:cursor-grabbing"
        style={{ height: H + 80 }}
        onPointerEnter={(e) => { if (e.pointerType === 'mouse') hover.current = true; }}
        onPointerLeave={() => { hover.current = false; press.current = null; }}
        onPointerDown={(e) => { press.current = { x: e.clientX, d: drag.current, moved: false }; }}
        onPointerMove={(e) => {
          const p = press.current; if (!p) return;
          const dx = e.clientX - p.x;
          if (Math.abs(dx) > 4) p.moved = true;
          drag.current = p.d + dx * 0.25;
        }}
        onPointerUp={() => { setTimeout(() => { press.current = null; }, 0); }}
        onClickCapture={(e) => { if (press.current?.moved) { e.preventDefault(); e.stopPropagation(); } }}
      >
        <motion.div className="orbit" style={{ rotateY: rot, z: -R }}>
          {VIDEOS.map((vid, i) => <Card key={vid.id} i={i} rot={rot} w={W} h={H} r={R} id={vid.id} title={vid.title} />)}
        </motion.div>
      </div>

      <div className="flex min-h-[88px] flex-col items-center gap-3 px-5 text-center">
        <span className="tag">{v.tag}</span>
        <motion.a key={v.id} href={ytUrl(v.id)} target="_blank" rel="noopener" className="h max-w-[26ch] text-[clamp(22px,2.2vw,30px)] no-underline hover:text-brand" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}>
          {v.title}
        </motion.a>
        <span className="flex items-center gap-2 text-[14px] text-ink-3"><HandGrabbingIcon size={16} weight="bold" />Drag to turn, tap to watch</span>
      </div>
    </div>
  );
}

function Card({ i, rot, w, h, r, id, title }: { i: number; rot: MotionValue<number>; w: number; h: number; r: number; id: string; title: string }) {
  // how far this card is from facing the viewer, 0 = front, 1 = back
  const away = useTransform(rot, (v) => {
    const a = ((((i * STEP + v) % 360) + 540) % 360) - 180;
    return Math.abs(a) / 180;
  });
  const dim = useTransform(away, [0, 0.5, 1], [0, 0.45, 0.8]);
  return (
    <a
      href={ytUrl(id)} target="_blank" rel="noopener" aria-label={`Watch on YouTube: ${title}`}
      className="orbit-card group block overflow-hidden rounded-[18px] bg-ink shadow-[0_30px_60px_-30px_rgba(12,12,16,.6)]"
      style={{ width: w, height: h, marginLeft: -w / 2, marginTop: -h / 2, transform: `rotateY(${i * STEP}deg) translateZ(${r}px)` }}
      draggable={false}
    >
      <img src={ytThumb(id)} alt="" draggable={false} loading="lazy" className="h-full w-full object-cover" />
      <motion.span className="pointer-events-none absolute inset-0 bg-paper" style={{ opacity: dim }} />
      <span className="absolute bottom-4 left-4 grid h-12 w-12 place-items-center rounded-full bg-brand text-white transition-transform duration-500 group-hover:scale-110"><PlayIcon size={20} weight="fill" /></span>
    </a>
  );
}
