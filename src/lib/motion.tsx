import { ArrowRightIcon, ArrowUpRightIcon } from '@phosphor-icons/react';
import { animate, motion, useInView, useMotionValue, useReducedMotion, useScroll, useSpring, useTransform } from 'motion/react';
import { type CSSProperties, type ReactNode, useEffect, useLayoutEffect, useRef, useState } from 'react';

export const EASE = [0.16, 1, 0.3, 1] as const;

/** Fades and lifts its children in once, when they scroll into view. */
export function Reveal({ children, delay = 0, y = 28, className, as = 'div' }: { children: ReactNode; delay?: number; y?: number; className?: string; as?: 'div' | 'li' | 'section' }) {
  const reduce = useReducedMotion();
  const M = motion[as];
  return (
    <M
      className={className}
      initial={reduce ? false : { opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '0px 0px -12% 0px' }}
      transition={{ duration: 0.9, ease: EASE, delay }}
    >
      {children}
    </M>
  );
}

/** Splits a line into words that rise from a mask one after another. */
export function Words({ text, className, delay = 0, stagger = 0.06, inView = false }: { text: string; className?: string; delay?: number; stagger?: number; inView?: boolean }) {
  const reduce = useReducedMotion();
  const words = text.split(' ');
  return (
    <span className={className} aria-label={text} role="text">
      {words.map((w, i) => (
        <span key={i} aria-hidden="true" style={{ display: 'inline-block', overflow: 'hidden', verticalAlign: 'top', paddingBottom: '0.08em', marginBottom: '-0.08em' }}>
          <motion.span
            style={{ display: 'inline-block' }}
            initial={reduce ? false : { y: '105%' }}
            {...(inView ? { whileInView: { y: 0 }, viewport: { once: true } } : { animate: { y: 0 } })}
            transition={{ duration: 0.95, ease: EASE, delay: delay + i * stagger }}
          >
            {w}
            {i < words.length - 1 ? ' ' : ''}
          </motion.span>
        </span>
      ))}
    </span>
  );
}

/** Counts up to `to` when it scrolls into view. */
export function CountUp({ to, suffix = '', prefix = '', className, format = true }: { to: number; suffix?: string; prefix?: string; className?: string; format?: boolean }) {
  const ref = useRef<HTMLSpanElement>(null);
  const seen = useInView(ref, { once: true, margin: '0px 0px -10% 0px' });
  const reduce = useReducedMotion();
  const [v, setV] = useState(reduce ? to : 0);
  useEffect(() => {
    if (!seen || reduce) return;
    const c = animate(0, to, { duration: 1.8, ease: EASE, onUpdate: (x) => setV(x) });
    return () => c.stop();
  }, [seen, to, reduce]);
  const n = Math.round(v);
  return (
    <span ref={ref} className={className} aria-label={`${prefix}${to.toLocaleString('en-IN')}${suffix}`}>
      <span aria-hidden="true">{prefix}{format ? n.toLocaleString('en-IN') : n}{suffix}</span>
    </span>
  );
}

/** Pulls its child a little towards the pointer while hovered. */
export function Magnetic({ children, strength = 0.28, className }: { children: ReactNode; strength?: number; className?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const x = useMotionValue(0), y = useMotionValue(0);
  const sx = useSpring(x, { stiffness: 220, damping: 16, mass: 0.4 });
  const sy = useSpring(y, { stiffness: 220, damping: 16, mass: 0.4 });
  const reduce = useReducedMotion();
  return (
    <motion.span
      ref={ref}
      className={className ?? 'inline-flex'}
      style={{ x: sx, y: sy }}
      onPointerMove={(e) => {
        if (reduce || e.pointerType !== 'mouse' || !ref.current) return;
        const r = ref.current.getBoundingClientRect();
        x.set((e.clientX - r.left - r.width / 2) * strength);
        y.set((e.clientY - r.top - r.height / 2) * strength);
      }}
      onPointerLeave={() => { x.set(0); y.set(0); }}
    >
      {children}
    </motion.span>
  );
}

export function Arrow({ className = 'arr', size = 18 }: { className?: string; size?: number }) {
  return <ArrowRightIcon className={className} size={size} weight="bold" aria-hidden="true" />;
}

export function ArrowUR({ size = 16, className = 'arr' }: { size?: number; className?: string }) {
  return <ArrowUpRightIcon className={className} size={size} weight="bold" aria-hidden="true" />;
}

/** Highlighter stroke that is drawn across the words as they scroll up the screen. */
export function Mark({ children, className = '' }: { children: ReactNode; className?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 0.9', 'start 0.5'] });
  const mk = useTransform(scrollYProgress, [0, 1], ['0%', '100%']);
  return <motion.span ref={ref} className={`mark ${className}`} style={reduce ? undefined : ({ '--mk': mk } as unknown as CSSProperties)}>{children}</motion.span>;
}

/** Highlighter stroke drawn once, on a timer, after `delay` seconds. */
export function MarkIn({ children, delay = 0, className = '' }: { children: ReactNode; delay?: number; className?: string }) {
  const reduce = useReducedMotion();
  return (
    <motion.span
      className={`mark ${className}`}
      initial={reduce ? false : ({ '--mk': '0%' } as never)}
      animate={{ '--mk': '100%' } as never}
      transition={{ delay, duration: 0.7, ease: EASE }}
    >{children}</motion.span>
  );
}

/** One line of text sized so it exactly fills the width of its box. */
export function FitText({ children, className = '', max = 2000 }: { children: ReactNode; className?: string; max?: number }) {
  const host = useRef<HTMLDivElement>(null);
  const inner = useRef<HTMLSpanElement>(null);
  useLayoutEffect(() => {
    const h = host.current!, el = inner.current!;
    const fit = () => {
      el.style.fontSize = '100px';
      const tw = el.scrollWidth;
      if (tw) el.style.fontSize = `${Math.min(max, (100 * h.clientWidth) / tw)}px`;
    };
    fit();
    const ro = new ResizeObserver(fit); ro.observe(h);
    document.fonts?.ready.then(fit);
    return () => ro.disconnect();
  }, [max]);
  return <div ref={host} className={className}><span ref={inner} className="block w-max whitespace-nowrap">{children}</span></div>;
}
