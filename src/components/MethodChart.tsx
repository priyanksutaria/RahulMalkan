import { AnimatePresence, motion, useMotionValueEvent, useReducedMotion, useScroll, useTransform } from 'motion/react';
import { useRef, useState } from 'react';
import { EASE } from '../lib/motion';

const STEPS = [
  { t: 'Strategy', d: 'Know what the paper rewards before chapter one: the weightage, the question patterns, and where marks are won.' },
  { t: 'Planning', d: 'A week-by-week plan from the first lecture to exam day, built backwards from your attempt date.' },
  { t: 'Execution', d: 'Concept, then the question, then the marks. Compilers for practice, pocket books for the last week.' },
  { t: 'Results', d: 'Clear the attempt, then move up a level with a teacher who already knows how you study.' },
];

// A rising, slightly noisy line through four milestones (viewBox 1000 x 600).
const NODES: [number, number][] = [[120, 470], [400, 380], [660, 250], [930, 90]];
const PATH = 'M0,540 C40,530 70,500 120,470 S200,470 240,440 S330,420 400,380 S470,400 520,330 S600,300 660,250 S740,260 790,190 S880,120 930,90 L1000,60';

export default function MethodChart() {
  const ref = useRef<HTMLElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end end'] });
  const draw = useTransform(scrollYProgress, [0.04, 0.92], [reduce ? 1 : 0, 1]);
  const [i, setI] = useState(0);
  useMotionValueEvent(scrollYProgress, 'change', (v) => setI(Math.max(0, Math.min(3, Math.floor((v - 0.02) * 4.2)))));

  return (
    <section ref={ref} className="relative h-[340vh] bg-ink text-white">
      <div className="sticky top-0 flex h-screen flex-col overflow-hidden">
        <div className="wrap flex w-full flex-1 flex-col justify-center gap-8 py-20 lg:grid lg:grid-cols-[0.85fr_1.15fr] lg:items-center lg:gap-14">
          <div className="flex flex-col gap-8">
            <h2 className="d text-[clamp(44px,5.6vw,88px)]">Strategy first. <span className="text-hi">Results last.</span></h2>
            <div className="flex gap-2" role="tablist" aria-label="Method">
              {STEPS.map((s, n) => (
                <span key={s.t} role="tab" aria-selected={n === i} className={`h-1.5 flex-1 rounded-full transition-colors duration-500 ${n <= i ? 'bg-hi' : 'bg-white/15'}`} />
              ))}
            </div>
            <div className="relative min-h-[190px]">
              <AnimatePresence mode="wait">
                <motion.div key={i} initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -24 }} transition={{ duration: 0.45, ease: EASE }}>
                  <div className="d text-[clamp(52px,6vw,96px)] text-white">{STEPS[i].t}</div>
                  <p className="mt-4 max-w-[40ch] text-[19px] leading-relaxed text-white/70">{STEPS[i].d}</p>
                </motion.div>
              </AnimatePresence>
            </div>
          </div>

          <div className="relative aspect-[5/3] w-full">
            <svg viewBox="0 0 1000 600" className="absolute inset-0 h-full w-full overflow-visible" aria-hidden="true">
              {[120, 240, 360, 480].map((y) => <line key={y} x1="0" x2="1000" y1={y} y2={y} stroke="rgba(255,255,255,.07)" />)}
              <clipPath id="mc-reveal"><motion.rect x="0" y="0" width="1000" height="600" style={{ scaleX: draw, originX: 0 }} /></clipPath>
              <path d={`${PATH} L1000,600 L0,600 Z`} fill="rgba(225,255,60,.08)" clipPath="url(#mc-reveal)" />
              <motion.path d={PATH} fill="none" stroke="#E1FF3C" strokeWidth="5" strokeLinecap="round" style={{ pathLength: draw }} />
              {NODES.map(([x, y], n) => (
                <g key={n}>
                  <motion.circle cx={x} cy={y} r={n <= i ? 13 : 8} fill={n <= i ? '#E1FF3C' : '#0C0C10'} stroke="#E1FF3C" strokeWidth="4" animate={{ r: n === i ? 16 : n < i ? 11 : 8 }} transition={{ duration: 0.4 }} />
                  <text x={x} y={y - 34} textAnchor="middle" fontFamily="Cabinet Grotesk,sans-serif" fontWeight="700" fontSize="30" fill={n <= i ? '#fff' : 'rgba(255,255,255,.3)'} style={{ transition: 'fill .4s' }}>{STEPS[n].t}</text>
                </g>
              ))}
            </svg>
          </div>
        </div>
      </div>
    </section>
  );
}
