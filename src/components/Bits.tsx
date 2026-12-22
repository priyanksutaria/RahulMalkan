import { AsteriskIcon } from '@phosphor-icons/react';
import { motion } from 'motion/react';
import type { ReactNode } from 'react';
import { Link } from 'react-router';
import { type Course, COURSES, inr, priceLabel } from '../data/catalog';
import { Arrow, EASE, Words } from '../lib/motion';
import { CoursePoster } from './CoursePoster';

/** Each exam owns one colour across the site: panels, covers, book jackets. */
export type Tone = { cls: string; sub: string; bg: string; fg: string; acc: string };
const TONES: Record<string, Tone> = {
  CFA: { cls: 'bg-brand text-white', sub: 'text-white/70', bg: 'var(--color-brand)', fg: '#FFFFFF', acc: '#E1FF3C' },
  'CA Final': { cls: 'bg-ink text-white', sub: 'text-white/60', bg: '#0C0C10', fg: '#FFFFFF', acc: '#E1FF3C' },
  'CA Inter': { cls: 'bg-card text-ink ring-1 ring-line', sub: 'text-ink-3', bg: '#FBFBF8', fg: '#0C0C10', acc: 'var(--color-brand)' },
  'CA Foundation': { cls: 'bg-hi text-ink', sub: 'text-ink/60', bg: '#E1FF3C', fg: '#0C0C10', acc: 'var(--color-brand)' },
};
const BEYOND: Tone = { cls: 'bg-paper-2 text-ink', sub: 'text-ink-3', bg: '#E7E7E1', fg: '#0C0C10', acc: 'var(--color-brand)' };
export const tone = (exam: string) => TONES[exam] ?? BEYOND;

/** Section headline with optional support copy under it and an action on the right. */
export function SectionHead({ title, sub, accent, children, className = '' }: { title: string; sub?: string; accent?: string; children?: ReactNode; className?: string }) {
  return (
    <div className={`flex flex-wrap items-end justify-between gap-8 ${className}`}>
      <div className="flex max-w-[1000px] flex-col gap-6">
        <h2 className="d text-[clamp(48px,7.2vw,112px)]">
          <Words inView text={title} stagger={0.04} />
          {accent && <> <span className="text-brand"><Words inView text={accent} delay={0.15} stagger={0.04} /></span></>}
        </h2>
        {sub && <p className="max-w-[52ch] text-[19px] leading-relaxed text-ink-2">{sub}</p>}
      </div>
      {children}
    </div>
  );
}

function series(code: string) {
  let s = [...code].reduce((a, c) => a + c.charCodeAt(0) * 31, 7);
  const r = () => ((s = (s * 1103515245 + 12345) % 2147483648) / 2147483648);
  const pts: [number, number][] = [];
  for (let i = 0; i < 9; i++) pts.push([150 + i * 19, Math.round(Math.max(28, Math.min(120, 116 - i * 11 + (r() - 0.5) * 30)))]);
  return pts;
}

/**
 * Poster-style cover: exam colour, code in display type, a rising line.
 * Pass `poster` to get the 16:10 card poster with Prof. Malkan instead (same box).
 */
export function CourseCover({ c, className = '', poster = false }: { c: Course; className?: string; poster?: boolean }) {
  if (poster) return <CoursePoster c={c} size="card" className={className} />;
  const t = tone(c.exam);
  const pts = series(c.code);
  const line = pts.map((p) => p.join(',')).join(' ');
  const last = pts[pts.length - 1];
  const big = c.code.length > 7 ? 46 : 58;
  return (
    <svg viewBox="0 0 320 200" role="img" aria-label={`${c.title} cover`} className={`block w-full ${className}`}>
      <rect width="320" height="200" style={{ fill: t.bg }} />
      {t.fg === '#0C0C10' && t.bg !== '#E1FF3C' && <rect x=".5" y=".5" width="319" height="199" fill="none" stroke="rgba(12,12,16,.1)" />}
      <polygon points={`${line} ${last[0]},200 150,200`} style={{ fill: t.acc }} opacity=".14" />
      <motion.polyline points={line} fill="none" style={{ stroke: t.acc }} strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round"
        initial={{ pathLength: 0 }} whileInView={{ pathLength: 1 }} viewport={{ once: true }} transition={{ duration: 1.4, ease: 'easeOut' }} />
      <circle cx={last[0]} cy={last[1]} r="6" style={{ fill: t.bg, stroke: t.acc }} strokeWidth="3.5" />
      <text x="20" y="34" fontFamily="JetBrains Mono,monospace" fontSize="11" fontWeight="500" style={{ fill: t.fg }} opacity=".7" letterSpacing=".6">{c.exam.toUpperCase()}</text>
      <text x="16" y="182" fontFamily="Cabinet Grotesk,sans-serif" fontSize={big} fontWeight="800" style={{ fill: t.fg }} letterSpacing="-2.5">{c.code}</text>
    </svg>
  );
}

export function kindLabel(c: Course) {
  return c.exam === 'CFA' && c.kind === 'video' ? 'Online course' : c.kind === 'live' ? 'Live batch' : c.kind === 'book' ? 'Book' : c.kind === 'platform' ? 'RM Atom' : 'Recorded';
}

export function CourseCard({ c }: { c: Course }) {
  return (
    <Link to={`/courses/${c.slug}`} className="group flex h-full flex-col gap-2 rounded-[20px] bg-card p-2 no-underline ring-1 ring-line transition-[transform,box-shadow] duration-500 [transition-timing-function:var(--ease-out-expo)] hover:-translate-y-1.5 hover:shadow-[0_30px_50px_-30px_rgba(12,12,16,.45)]">
      <div className="overflow-hidden rounded-[14px]"><div className="transition-transform duration-700 [transition-timing-function:var(--ease-out-expo)] group-hover:scale-[1.06]"><CourseCover c={c} poster /></div></div>
      <div className="flex flex-1 flex-col gap-3 p-4">
        <div className="flex flex-wrap items-center gap-2">
          <span className="tag">{kindLabel(c)}</span>
          {c.off && <span className="tag hi">{c.off}</span>}
        </div>
        <div className="h text-[22px] leading-[1.1]">{c.title}</div>
        <div className="mt-auto flex items-end justify-between gap-3 pt-2">
          <div className="flex items-baseline gap-2">
            <span className="num text-[19px] font-bold">{priceLabel(c)}</span>
            {c.mrp && <span className="num text-[14px] text-ink-3 line-through">{inr(c.mrp)}</span>}
          </div>
          <span className="grid h-11 w-11 place-items-center rounded-full bg-ink/5 transition-colors duration-300 group-hover:bg-brand group-hover:text-white"><Arrow size={18} className="" /></span>
        </div>
      </div>
    </Link>
  );
}

export function Book3D({ c, w = 180, jacket }: { c: Course; w?: number; jacket?: { bg: string; fg: string; acc: string } }) {
  const h = w * 1.38;
  const t = jacket ?? tone(c.exam);
  const sym = c.code.split('-')[0];
  const sub = c.title.replace(sym, '').replace(/^[\s·]+/, '').trim() || c.subject;
  return (
    <div className="book mx-auto" style={{ width: w, height: h }}>
      <div className="book-body h-full w-full">
        <div className="book-face overflow-hidden" style={{ background: t.bg, color: t.fg, boxShadow: '26px 30px 44px -22px rgba(12,12,16,.55)' }}>
          <div className="absolute inset-y-0 left-0 w-[7%] bg-black/15" />
          <div className="flex h-full flex-col pb-[10%] pl-[16%] pr-[10%] pt-[12%]">
            <div className="font-mono uppercase tracking-[.08em] opacity-70" style={{ fontSize: w * 0.05 }}>{c.exam}</div>
            <div className="d mt-auto leading-[.85]" style={{ fontSize: w * 0.25 }}>{sym}</div>
            <div className="mt-2 font-bold leading-snug opacity-80" style={{ fontSize: w * 0.062 }}>{sub}</div>
            <div className="mt-[12%] h-[3px] w-[40%]" style={{ background: t.acc }} />
            <div className="mt-2 font-bold tracking-[.02em]" style={{ fontSize: w * 0.052 }}>Prof. Rahul Malkan</div>
          </div>
        </div>
        <div className="book-pages" />
        <div className="book-spine" style={{ background: t.bg, filter: 'brightness(.8)' }} />
      </div>
    </div>
  );
}

/** The one marquee on the site: every course with its price, on a highlighter strip. */
export function Ticker() {
  const items = COURSES.filter((c) => c.kind !== 'book' && !c.slug.endsWith('-4m') && !c.status).sort((a, b) => Number(b.exam === 'CFA') - Number(a.exam === 'CFA'));
  const row = items.map((c) => (
    <span key={c.slug} className="inline-flex items-center gap-5 whitespace-nowrap pr-5">
      <span className="h text-[clamp(22px,2.4vw,34px)]">{c.code}</span>
      <span className="text-[17px] font-medium text-ink/70">{c.subject}</span>
      <span className="num text-[17px] font-bold">{c.kind === 'live' ? 'Live' : priceLabel(c).replace('from ', '')}</span>
      <AsteriskIcon size={26} weight="bold" className="text-brand" />
    </span>
  ));
  return (
    <section aria-label="Courses" className="mq-host relative z-10 -rotate-[1.2deg] overflow-hidden bg-hi py-4 shadow-[0_20px_40px_-25px_rgba(12,12,16,.5)]">
      <div className="mq" aria-hidden="true">{row}{row}</div>
    </section>
  );
}

export function PageHero({ title, accent, children, side }: { title: string; accent?: string; children?: ReactNode; side?: ReactNode }) {
  return (
    <section className="relative overflow-hidden">
      <div className="wrap relative grid items-end gap-12 pb-16 pt-14 md:pt-20 lg:grid-cols-[1.3fr_1fr] lg:pb-24">
        <div className="flex flex-col gap-8">
          <h1 className="d text-[clamp(60px,9vw,148px)]">
            <Words text={title} />
            {accent && <><br /><span className="text-brand"><Words text={accent} delay={0.2} /></span></>}
          </h1>
          <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.45, duration: 0.9, ease: EASE }}>{children}</motion.div>
        </div>
        {side}
      </div>
    </section>
  );
}
