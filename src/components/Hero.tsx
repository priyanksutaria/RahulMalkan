import { ArrowRightIcon } from '@phosphor-icons/react';
import { motion, useReducedMotion, useScroll, useTransform } from 'motion/react';
import { useRef } from 'react';
import { Link } from 'react-router';
import { INTRO } from '../lib/intro';
import { Arrow, EASE, FitText, Magnetic } from '../lib/motion';
import CandleChart from './CandleChart';
import RMMark from './RMMark';

const EXAMS = [
  { label: 'CFA® Level I', sub: 'Full course, 7-day free trial', to: '/courses/cfa-level-1' },
  { label: 'CA Final', sub: 'FR and AFM', to: '/courses?exam=CA%20Final' },
  { label: 'CA Inter', sub: 'AA, FM and SM', to: '/courses?exam=CA%20Inter' },
  { label: 'Foundation', sub: 'Accounting', to: '/courses?exam=CA%20Foundation' },
];

function Letters({ text, delay }: { text: string; delay: number }) {
  const reduce = useReducedMotion();
  return (
    <span className="inline-block overflow-hidden pb-[.04em] align-top">
      {text.split('').map((ch, i) => (
        <motion.span key={i} className="inline-block" initial={reduce ? false : { y: '105%' }} animate={{ y: 0 }} transition={{ delay: delay + i * 0.035, duration: 1.1, ease: EASE }}>
          {ch === ' ' ? ' ' : ch}
        </motion.span>
      ))}
    </span>
  );
}

export default function Hero() {
  const ref = useRef<HTMLElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end start'] });
  const nameY = useTransform(scrollYProgress, [0, 1], ['0%', reduce ? '0%' : '-55%']);
  const photoY = useTransform(scrollYProgress, [0, 1], ['0%', reduce ? '0%' : '14%']);
  const photoS = useTransform(scrollYProgress, [0, 1], [1, reduce ? 1 : 1.06]);
  const topY = useTransform(scrollYProgress, [0, 1], ['0%', reduce ? '0%' : '-30%']);
  const D = INTRO;

  return (
    <section ref={ref} className="relative -mt-[76px] overflow-hidden bg-brand text-white">
      <div className="relative mx-auto h-[max(680px,calc(100dvh-40px))] max-w-[1600px]">
        {/* live chart behind the photo */}
        <motion.div className="absolute right-[3%] top-[58%] hidden h-[22%] w-[40%] lg:block" initial={{ opacity: 0 }} animate={{ opacity: 0.6 }} transition={{ delay: D + 0.6, duration: 1.4 }} aria-hidden="true">
          <CandleChart tone="brand" count={22} every={1200} />
        </motion.div>

        {/* copy */}
        <motion.div style={{ y: topY }} className="wrap relative z-30 grid gap-10 pt-[108px] md:pt-[136px] lg:grid-cols-[1fr_auto]">
          <div className="flex max-w-[560px] flex-col gap-8">
            <motion.p
              className="h text-[clamp(22px,2.6vw,38px)] font-medium leading-[1.12] tracking-[-.02em]"
              initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: D + 0.35, duration: 1, ease: EASE }}
            >
              CFA® Level I, and CA from Foundation to Final. <span className="text-hi">Taught properly,</span> in Kandivali and online.
            </motion.p>
            <motion.div className="flex flex-wrap gap-3" initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: D + 0.5, duration: 1, ease: EASE }}>
              <Magnetic><Link className="btn light md:!min-h-[60px] md:!px-8 md:!text-[17px]" to="/courses">Explore courses <Arrow /></Link></Magnetic>
              <Link className="btn ghost-w md:!min-h-[60px] md:!px-8 md:!text-[17px]" to="/free-material">Get free notes</Link>
            </motion.div>
          </div>

          <nav aria-label="Exams" className="hidden w-[260px] flex-col self-start lg:flex">
            {EXAMS.map((e, i) => (
              <motion.div key={e.label} initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: D + 0.55 + i * 0.08, duration: 0.9, ease: EASE }}>
                <Link to={e.to} className={`group flex items-center justify-between border-t border-white/25 py-3.5 no-underline ${i === EXAMS.length - 1 ? 'border-b' : ''}`}>
                  <span>
                    <span className="h block text-[22px]">{e.label}</span>
                    <span className="text-[14px] text-white/65">{e.sub}</span>
                  </span>
                  <span className="grid h-9 w-9 place-items-center rounded-full bg-white/10 transition-all duration-500 group-hover:-rotate-45 group-hover:bg-hi group-hover:text-ink"><ArrowRightIcon size={16} weight="bold" /></span>
                </Link>
              </motion.div>
            ))}
          </nav>
        </motion.div>

        {/* photo */}
        <motion.div style={{ y: photoY, scale: photoS }} className="pointer-events-none absolute inset-x-0 bottom-0 z-10 flex origin-bottom justify-center">
          <motion.img
            src="/rm-arms.webp" alt="Prof. Rahul Malkan"
            className="h-[min(78vh,760px)] w-auto max-w-none max-md:h-[50vh] md:translate-x-[6%]"
            initial={reduce ? false : { y: 120, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: D + 0.1, duration: 1.3, ease: EASE }}
          />
        </motion.div>

        {/* sticker */}
        <motion.div
          className="absolute left-[27%] top-[47%] z-20 hidden xl:block"
          initial={{ scale: 0, rotate: -90 }} animate={{ scale: 1, rotate: 0 }} transition={{ delay: D + 1.1, type: 'spring', stiffness: 120, damping: 14 }}
          aria-hidden="true"
        >
          <Sticker />
        </motion.div>

        {/* masthead in front of him */}
        <motion.h1 style={{ y: nameY }} className="d pointer-events-none absolute inset-x-0 bottom-0 z-20 px-[clamp(12px,1.6vw,28px)] text-white">
          <span className="sr-only">Prof. Rahul Malkan</span>
          <span aria-hidden="true" className="block md:hidden">
            <span className="block text-[25vw] leading-[.8] tracking-[-.055em]"><Letters text="Rahul" delay={D + 0.2} /></span>
            <span className="block pb-[2vw] text-[25vw] leading-[.8] tracking-[-.055em]"><Letters text="Malkan" delay={D + 0.35} /></span>
          </span>
          <FitText className="hidden pb-[.6vw] leading-[.8] tracking-[-.055em] md:block" max={420}>
            <span aria-hidden="true"><Letters text="Rahul Malkan" delay={D + 0.2} /></span>
          </FitText>
        </motion.h1>
      </div>
    </section>
  );
}

function Sticker() {
  const txt = '50,000+ students • 20+ years teaching • ';
  return (
    <div className="relative grid h-[150px] w-[150px] place-items-center rounded-full bg-hi text-ink shadow-[0_20px_40px_-20px_rgba(0,0,0,.5)]">
      <svg viewBox="0 0 150 150" className="absolute inset-0 h-full w-full animate-[spin_18s_linear_infinite]">
        <defs><path id="st" d="M75,75 m-56,0 a56,56 0 1,1 112,0 a56,56 0 1,1 -112,0" /></defs>
        <text fontFamily="JetBrains Mono,monospace" fontSize="10.4" fontWeight="500" letterSpacing="1.2" fill="#0C0C10">
          <textPath href="#st" textLength="348" lengthAdjust="spacing">{txt.toUpperCase()}</textPath>
        </text>
      </svg>
      <RMMark tone="lime" className="w-[62px]" />
    </div>
  );
}
