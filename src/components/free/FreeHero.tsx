import { animate, motion, useInView, useMotionValue, useReducedMotion, useScroll, useSpring, useTransform } from 'motion/react';
import { useEffect, useRef } from 'react';
import { INTRO } from '../../lib/intro';
import { Arrow, EASE, Magnetic, Words } from '../../lib/motion';
import BookPile from './BookPile';
import { type Item, isPdf, mb } from './data';

/** A number that counts up once, written straight to the DOM (no re-renders). */
function Tally({ to, digits = 0, delay = 0.9 }: { to: number; digits?: number; delay?: number }) {
  const ref = useRef<HTMLSpanElement>(null);
  const seen = useInView(ref, { once: true });
  const reduce = useReducedMotion();
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const put = (v: number) => { el.textContent = v.toFixed(digits); };
    if (!seen || reduce) { put(to); return; }
    const c = animate(0, to, { duration: 1.6, delay, ease: EASE, onUpdate: put });
    return () => c.stop();
  }, [seen, reduce, to, digits, delay]);
  return <span ref={ref} className="num">{to.toFixed(digits)}</span>;
}

export default function FreeHero({ files, onBrowse }: { files: Item[]; onBrowse: () => void }) {
  const ref = useRef<HTMLElement>(null);
  const reduce = useReducedMotion();
  const D = INTRO - 0.35; // waits for the preloader on a first visit
  const pdfs = files.filter(isPdf);
  const totalMb = pdfs.reduce((a, f) => a + mb(f.bytes), 0);

  // the pile: text books first, one per subject where possible
  const seenCode = new Set<string>();
  const pile = [...pdfs].sort((a, b) => Number(b.type === 'Text book') - Number(a.type === 'Text book') || (b.bytes ?? 0) - (a.bytes ?? 0))
    .filter((f) => { const k = f.title.split(' ')[0] + f.exam + f.type; if (seenCode.has(k)) return false; seenCode.add(k); return true; })
    .slice(0, 6)
    .reverse(); // heaviest at the bottom

  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end start'] });
  const px = useMotionValue(0), py = useMotionValue(0);
  const sx = useSpring(px, { stiffness: 60, damping: 18 }), sy = useSpring(py, { stiffness: 60, damping: 18 });
  const rx = useTransform(sy, (v) => 57 - v * 8);
  const rz = useTransform(sx, (v) => -36 + v * 11);
  const copyY = useTransform(scrollYProgress, [0, 1], ['0%', reduce ? '0%' : '-18%']);
  const slipY = useTransform(scrollYProgress, [0, 1], [0, reduce ? 0 : 90]);
  const slipR = useTransform(scrollYProgress, [0, 1], [-5, reduce ? -5 : 4]);

  return (
    <section
      ref={ref}
      className="fl-desk relative -mt-[76px] overflow-hidden text-paper"
      onPointerMove={(e) => {
        if (reduce || e.pointerType !== 'mouse' || !ref.current) return;
        const r = ref.current.getBoundingClientRect();
        px.set(((e.clientX - r.left) / r.width) * 2 - 1);
        py.set(((e.clientY - r.top) / r.height) * 2 - 1);
      }}
      onPointerLeave={() => { px.set(0); py.set(0); }}
    >
      <div className="wrap relative grid min-h-[min(920px,max(720px,100dvh))] items-center gap-4 pb-10 pt-[132px] lg:grid-cols-[minmax(0,1fr)_minmax(0,1.08fr)] lg:pb-16 lg:pt-[120px]">
        <motion.div style={{ y: copyY }} className="relative z-10 flex flex-col gap-8">
          <h1 className="d text-[clamp(56px,7vw,116px)]">
            <Words text="Free to learn." delay={D} />
            <br />
            <span className="text-hi"><Words text="Free to keep." delay={D + 0.2} /></span>
          </h1>
          <motion.p className="max-w-[40ch] text-[19px] leading-relaxed text-paper/75" initial={reduce ? false : { opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: D + 0.45, duration: 0.9, ease: EASE }}>
            {pdfs.length} text books and compilers, the same ones the courses use. Download any of them, no sign-up.
          </motion.p>
          <motion.div initial={reduce ? false : { opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: D + 0.6, duration: 0.9, ease: EASE }}>
            <Magnetic>
              <a href="#library" className="btn light md:!min-h-[60px] md:!px-8 md:!text-[17px]" onClick={(e) => { e.preventDefault(); onBrowse(); }}>Browse the shelf <Arrow /></a>
            </Magnetic>
          </motion.div>
        </motion.div>

        <div className="relative h-[380px] sm:h-[480px] lg:h-[640px]">
          <div className="absolute inset-0 origin-center max-sm:scale-[.62] sm:max-lg:scale-[.8]">
            <BookPile books={pile} progress={scrollYProgress} rx={rx} rz={rz} delay={D} />
          </div>

          {/* the issue slip: what you are taking home */}
          <motion.div
            style={{ y: slipY, rotate: slipR }}
            className="absolute bottom-[2%] left-[2%] z-10 w-[min(250px,54vw)] rounded-[4px] bg-card p-5 max-sm:text-[14px] text-ink shadow-[0_34px_50px_-26px_rgba(2,14,18,.9)] max-sm:bottom-[-2%] max-sm:p-4 lg:bottom-[8%] lg:left-[-2%]"
            initial={reduce ? false : { opacity: 0, x: -40 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: D + 1, duration: 1, ease: EASE }}
          >
            <div className="flex items-baseline justify-between border-b-2 border-ink pb-2">
              <span className="mono font-bold text-ink">Issue slip</span>
              <span className="mono text-ink-3">Free library</span>
            </div>
            <dl className="mt-1 text-[15px] max-sm:text-[13.5px]">
              {[
                ['Books', <Tally key="b" to={pdfs.length} delay={D + 0.9} />],
                ['Size', <><Tally key="s" to={totalMb} digits={1} delay={D + 0.9} /> MB</>],
                ['Fee', <span key="f" className="num">₹0</span>],
                ['Due back', 'Never'],
              ].map(([k, v]) => (
                <div key={k as string} className="flex justify-between gap-3 border-b border-dashed border-ink/20 py-2 last:border-0">
                  <dt className="text-ink-3">{k}</dt>
                  <dd className="m-0 font-bold">{v}</dd>
                </div>
              ))}
            </dl>
            <motion.span
              aria-hidden="true"
              className="mono absolute -bottom-4 -right-4 rounded-md bg-card/0 border-[3px] border-brand px-2.5 py-1 !text-[17px] !font-bold !tracking-[.16em] text-brand"
              initial={reduce ? false : { scale: 2.6, opacity: 0, rotate: 0 }} animate={{ scale: 1, opacity: 0.9, rotate: -14 }}
              transition={{ type: 'spring', stiffness: 320, damping: 18, delay: D + 1.7 }}
            >Free</motion.span>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
