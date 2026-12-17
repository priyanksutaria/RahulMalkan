import { animate, AnimatePresence, motion } from 'motion/react';
import { useEffect, useState } from 'react';
import { SHOW_PRELOADER, introDone } from '../lib/intro';

const IO = [0.76, 0, 0.24, 1] as const;

/** First-visit counter on a cobalt sheet that lifts away to reveal the hero. */
export default function Preloader() {
  const [on, setOn] = useState(SHOW_PRELOADER);
  const [v, setV] = useState(0);

  useEffect(() => {
    if (!on) return;
    document.documentElement.style.overflow = 'hidden';
    const c = animate(0, 100, { duration: 1.25, ease: [0.65, 0, 0.35, 1], onUpdate: (x) => setV(Math.round(x)), onComplete: () => { introDone(); setOn(false); document.documentElement.style.overflow = ''; } });
    return () => c.stop();
  }, [on]);

  return (
    <AnimatePresence>
      {on && (
        <motion.div className="fixed inset-0 z-[300] flex flex-col justify-between overflow-hidden bg-brand p-[clamp(20px,4vw,56px)] text-white" exit={{ y: '-100%' }} transition={{ duration: 0.85, ease: IO }} aria-hidden="true">
          <div className="flex items-center justify-between">
            <span className="h text-[22px]">Rahul Malkan</span>
            <span className="mono text-white/70">CFA®, CA Final, Inter, Foundation</span>
          </div>
          <div className="flex items-end justify-between gap-6">
            <span className="d num text-[clamp(120px,26vw,420px)] leading-[.78]">{v}</span>
            <span className="mb-4 h-[3px] w-[30vw] origin-left bg-hi" style={{ transform: `scaleX(${v / 100})` }} />
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
