import { motion, type MotionValue, useReducedMotion, useScroll, useTransform } from 'motion/react';
import { useRef } from 'react';

/** A paragraph whose words light up one by one as it scrolls through the viewport. */
export default function ScrubText({ text, className, dim = 0.16, accent = [] as string[] }: { text: string; className?: string; dim?: number; accent?: string[] }) {
  const ref = useRef<HTMLParagraphElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 0.85', 'end 0.45'] });
  const words = text.split(' ');
  return (
    <p ref={ref} className={className} aria-label={text}>
      {words.map((w, i) => (
        <Word key={i} p={scrollYProgress} a={i / words.length} b={(i + 1) / words.length} dim={reduce ? 1 : dim} hot={accent.includes(w.replace(/[.,]/g, ''))}>{w}</Word>
      ))}
    </p>
  );
}

function Word({ children, p, a, b, dim, hot }: { children: string; p: MotionValue<number>; a: number; b: number; dim: number; hot: boolean }) {
  const o = useTransform(p, [a, b], [dim, 1]);
  return (
    <motion.span aria-hidden="true" style={{ opacity: o }} className={hot ? 'text-brand' : undefined}>
      {children}{' '}
    </motion.span>
  );
}
