import { motion, useReducedMotion } from 'motion/react';
import { type CSSProperties, useEffect, useId, useRef, useState } from 'react';
import { type Course, inr } from '../data/catalog';
import { EASE } from '../lib/motion';
import { Book3D, tone } from './Bits';
import RMMark from './RMMark';

/*
  Course hero poster: a magazine cover crossed with a quote board.
  The exam colour (tone) fills the field, a petrol plate carries the professor
  and a rising line, the ticker symbol is set huge, and a three-column board
  shows real facts from the catalog with the entry price under it.

  Everything is sized in container units (cqw), so the poster scales like an
  image: the same layout serves a 1440px page, a 390px phone and a 1200x630
  share image. Under 600px of width the hero switches to a taller layout (about 4:5) so the
  type stays readable.

  Photos: only the real transparent cut-outs in /public, never altered.
*/

type Size = 'hero' | 'card' | 'share';
type Pose = 'arms' | 'point' | 'present';

const POSES: Record<Pose, { src: string; w: number; h: number }> = {
  arms: { src: '/rm-arms.webp', w: 879, h: 1800 },
  point: { src: '/rm-point.webp', w: 289, h: 640 },
  present: { src: '/rm-present.webp', w: 457, h: 641 },
};

/**
 * One pose per course, fixed by exam and kind so neighbours on a page differ:
 * live batches point at the batch, books and CA Inter are presented,
 * CA Final and the CFA® lectures sold here get the arms-crossed cover.
 * Pointing faces the viewer's right, so that pose sits on the left; the other
 * two sit on the right with the text to their left.
 */
function poseFor(c: Course): Pose {
  if (c.kind === 'live' || c.kind === 'platform') return 'point';
  if (c.kind === 'book') return 'present';
  if (c.exam === 'CA Final') return 'arms';
  if (c.exam === 'CA Inter') return 'present';
  if (c.exam === 'CA Foundation') return 'point';
  if (c.exam === 'CFA') return c.buy.startsWith('http') ? 'present' : 'arms';
  return 'arms';
}

/** Book jacket for the poster: light on dark fields, ink on light ones. */
function jacketFor(c: Course) {
  return tone(c.exam).fg === '#FFFFFF'
    ? { bg: '#F2F2EE', fg: '#0C0C10', acc: '#0B4F5E' }
    : { bg: '#0C0C10', fg: '#FFFFFF', acc: '#E1FF3C' };
}

/** The big word: what a student scans for. */
function symFor(c: Course): string {
  const s = c.slug;
  if (c.kind === 'live') return 'LIVE';
  if (c.kind === 'book') return c.code.startsWith('FND') ? 'ACC' : c.code.split('-')[0];
  if (c.exam === 'CFA') return 'CFA';
  if (c.exam === 'FRM') return 'FRM';
  if (c.exam === 'NISM') return 'NISM';
  if (s.startsWith('ca-final-fr-afm')) return 'FR+AFM';
  if (s.startsWith('ca-inter-combo')) return 'G1+G2';
  if (s.startsWith('ca-inter-fm-sm')) return 'FM&SM';
  if (s.startsWith('ca-inter-advanced')) return 'AA';
  if (s.startsWith('ca-foundation')) return 'ACC';
  const head = c.code.split('-');
  return head.length > 1 ? head[1].replace(/\d+$/, '') : head[0];
}

const REG = new Set(['CFA', 'FRM']);

function examLabel(c: Course) {
  if (c.exam === 'CFA') return 'CFA® Level I';
  if (c.exam === 'FRM') return 'FRM® Part I';
  if (c.exam === 'NISM') return 'NISM certifications';
  return c.exam;
}

/** Short cover line under the big word. */
function titleFor(c: Course): string {
  const s = c.slug;
  if (c.kind === 'live') return c.subject === 'Accounting' ? 'Accounting batch' : c.subject === 'Both groups' ? 'Both groups batch' : `${c.subject} batch`;
  if (s.startsWith('ca-inter-fm-sm')) return 'Financial Management and Strategic Management';
  if (s === 'cfa-level-1') return 'Full course on RM Atom';
  if (c.exam === 'FRM') return 'Preparation course';
  if (c.kind === 'book') {
    const sym = symFor(c);
    const t = c.title.startsWith(sym + ' ') ? c.title.slice(sym.length + 1) : c.title;
    return t.replace(/ · /g, ', ');
  }
  const parts = c.title.split(' · ');
  const last = parts[parts.length - 1].replace(/\s*\(4 months\)$/, '');
  if (parts.length === 1) return last.replace(/^NISM\s+/i, '').replace(/^\w/, (m) => m.toUpperCase());
  return last.replace(/^FRM® /, '');
}

/** Up to three real facts from the catalog, most useful first. */
function factsFor(c: Course): [string, string][] {
  const f = new Map(c.facts ?? []);
  const out: [string, string][] = [];
  const add = (k: string, v?: string) => { if (v && out.length < 3 && !out.some((o) => o[0] === k)) out.push([k, v]); };
  if (c.kind === 'live') add('Classes', 'Kandivali + online');
  if (f.has('Hours')) add('Lectures', `${f.get('Hours')} hours`);
  add('Validity', f.get('Validity'));
  if (c.units?.length) add(c.exam === 'CFA' ? 'Topics' : 'Covers', c.exam === 'CFA' ? `All ${c.units.length}` : `${c.units.length} units`);
  add('Attempts', f.get('Attempts'));
  add('Free trial', f.get('Free trial'));
  add('Access', f.get('Access'));
  // Recorded CA courses come in two modes: Google Drive + PDF notes, or Google Drive + printed notes.
  if (c.modes?.length === 2 && c.kind === 'video' && c.exam !== 'CFA') add('Delivery', 'Drive + PDF or printed');
  else if (c.modes?.length === 1) add('Delivery', 'Google Drive');
  add('Paper', f.get('Group'));
  add('Groups', f.get('Groups'));
  if (c.kind === 'live' && c.status) add('Status', c.status === 'Enrolling' ? 'Enrolling now' : c.status);
  add('Syllabus', f.get('Syllabus'));
  if (c.kind === 'book') { add('For', `${c.exam} ${c.subject}`); add('Format', 'Book'); }
  // platform items (NISM, FRM) say it all in the price line: no board
  return out;
}

/** Lowest price the student can pay, before GST. */
function priceFor(c: Course): { from: boolean; main: string; paise?: string } | { text: string } {
  if (c.status === 'Free') return { text: 'Free on RM Atom' };
  const list = c.modePrice?.length ? c.modePrice : c.price ? [c.price[0]] : [];
  if (!list.length) return { text: c.status ?? 'Coming soon' };
  const low = Math.min(...list);
  const from = (c.modePrice?.length ?? 0) > 1 || !!c.price?.[1];
  const [main, paise] = inr(low).split('.');
  return { from, main, paise };
}

/** Deterministic rising line from the course code (same idea as CourseCover). */
function rise(code: string, n = 10): string {
  let s = [...code].reduce((a, ch) => a + ch.charCodeAt(0) * 31, 7);
  const r = () => ((s = (s * 1103515245 + 12345) % 2147483648) / 2147483648);
  const pts: string[] = [];
  for (let i = 0; i < n; i++) {
    const x = (i / (n - 1)) * 100;
    const y = Math.max(8, Math.min(92, 88 - i * 8.4 + (r() - 0.5) * 22));
    pts.push(`${x.toFixed(1)},${y.toFixed(1)}`);
  }
  return pts.join(' ');
}

const cq = (n: number) => `${n}cqw`;
const fs = (n: number, min: number) => `max(${min}px, ${n}cqw)`;

/** Measures the poster so the Book3D (sized in px) scales with it. */
function useWidth<T extends HTMLElement>() {
  const ref = useRef<T>(null);
  const [w, setW] = useState(0);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => setW(e.contentRect.width));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  return [ref, w] as const;
}

export function CoursePoster({ c, size = 'hero', className = '' }: { c: Course; size?: Size; className?: string }) {
  const [ref, w] = useWidth<HTMLDivElement>();
  const label = `${examLabel(c)} ${titleFor(c)}, with Prof. Rahul Malkan`;
  return (
    <div ref={ref} role="img" aria-label={label} className={`@container relative w-full select-none ${className}`}>
      {size === 'card' ? (
        <Wide c={c} w={w} compact ratio="16 / 10" />
      ) : size === 'share' ? (
        <Wide c={c} w={w} ratio="1200 / 630" eager />
      ) : (
        <>
          <div className="hidden @min-[600px]:block"><Wide c={c} w={w} ratio="16 / 10" eager /></div>
          <div className="@min-[600px]:hidden"><Tall c={c} w={w} /></div>
        </>
      )}
    </div>
  );
}

export default CoursePoster;

/* ------------------------------------------------------------------ parts */

function useLook(c: Course) {
  const t = tone(c.exam);
  const dark = t.fg === '#FFFFFF';
  const lime = t.bg === '#E1FF3C';
  return {
    t, dark,
    plate: c.exam === 'CFA' ? 'var(--color-brand-2)' : 'var(--color-brand)',
    markTone: (dark ? 'petrol' : lime ? 'lime' : 'paper') as 'petrol' | 'lime' | 'paper',
    soft: dark ? 'rgb(255 255 255 / .62)' : 'rgb(12 12 16 / .6)',
    rule: dark ? 'rgb(255 255 255 / .22)' : 'rgb(12 12 16 / .16)',
    // the highlighter tag must read on every field
    tagBg: lime ? 'var(--color-ink)' : 'var(--color-hi)',
    tagFg: lime ? 'var(--color-hi)' : 'var(--color-ink)',
  };
}

function Sym({ c, size }: { c: Course; size: number }) {
  const s = symFor(c);
  return (
    <span className="d block whitespace-nowrap" style={{ fontSize: cq(size), lineHeight: 0.8, letterSpacing: '-.04em' }}>
      {s}
      {REG.has(s) && <span style={{ fontSize: '.32em', verticalAlign: '1.35em', letterSpacing: 0, marginLeft: '.04em' }}>®</span>}
    </span>
  );
}

function symSize(c: Course, base: number) {
  const n = symFor(c).length;
  return n <= 2 ? base : n === 3 ? base * 0.84 : n === 4 ? base * 0.72 : n === 5 ? base * 0.6 : base * 0.52;
}

function Price({ c, size, min, look, stack }: { c: Course; size: number; min: number; look: ReturnType<typeof useLook>; stack?: boolean }) {
  const p = priceFor(c);
  if ('text' in p) return <span className="d block" style={{ fontSize: fs(size * (stack ? 0.8 : 1), min), lineHeight: 1, letterSpacing: '-.03em' }}>{p.text}</span>;
  const small: CSSProperties = { fontSize: 'max(11px, .42em)', color: look.soft };
  const tag = c.off && <span className="mono rounded-[6px] px-[.6em] py-[.3em]" style={{ fontSize: 'max(9.5px, .3em)', background: look.tagBg, color: look.tagFg, alignSelf: 'center' }}>{c.off}</span>;
  const figure = (
    <span className="d num whitespace-nowrap" style={{ lineHeight: 1, letterSpacing: '-.03em' }}>
      {p.main}{p.paise && <span style={{ fontSize: '.5em', verticalAlign: '.62em', letterSpacing: 0 }}>.{p.paise}</span>}
    </span>
  );
  if (stack) {
    return (
      <span className="flex flex-col" style={{ fontSize: fs(size, min), gap: '.14em' }}>
        {p.from && <span className="font-bold" style={small}>From</span>}
        {figure}
        <span className="flex items-center" style={{ gap: '.3em', marginTop: '.1em' }}><span className="font-bold" style={small}>+ GST</span>{tag}</span>
      </span>
    );
  }
  return (
    <span className="flex flex-wrap items-baseline" style={{ columnGap: '.35em', fontSize: fs(size, min) }}>
      {p.from && <span className="font-bold" style={small}>From</span>}
      {figure}
      <span className="font-bold" style={small}>+ GST</span>
      {tag}
    </span>
  );
}

function NameLine({ c, mark, name, sub, look }: { c: Course; mark: number; name: [number, number]; sub: [number, number]; look: ReturnType<typeof useLook> }) {
  return (
    <div className="flex items-center" style={{ gap: cq(mark * 0.32) }}>
      <RMMark tone={look.markTone} className="block w-auto shrink-0" />
      <span className="flex flex-col" style={{ gap: '.15em' }}>
        <span className="font-bold leading-none" style={{ fontSize: fs(name[0], name[1]) }}>Prof. Rahul Malkan</span>
        <span className="font-medium leading-none" style={{ fontSize: fs(sub[0], sub[1]), color: look.soft }}>{c.exam === 'CFA' || c.exam === 'FRM' || c.exam === 'NISM' ? '20+ years teaching finance' : '20+ years teaching CA'}</span>
      </span>
    </div>
  );
}

/** The professor on his plate, with the rising line behind him. */
function Figure({ c, pose, eager, imgStyle, plateStyle, lineStyle }: { c: Course; pose: Pose; eager?: boolean; imgStyle: CSSProperties; plateStyle: CSSProperties; lineStyle?: CSSProperties }) {
  const reduce = useReducedMotion();
  const p = POSES[pose];
  const pts = rise(c.code);
  const end = pts.split(' ').pop()!.split(',');
  const id = useId();
  return (
    <>
      <div className="absolute overflow-hidden" style={plateStyle} aria-hidden="true">
        <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute" style={lineStyle ?? { left: '8%', top: '20%', height: '46%', width: '84%' }}>
          <defs>
            <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#E1FF3C" stopOpacity=".16" />
              <stop offset="1" stopColor="#E1FF3C" stopOpacity="0" />
            </linearGradient>
          </defs>
          <polygon points={`0,100 ${pts} 100,100`} fill={`url(#${id})`} />
          <polyline points={pts} fill="none" stroke="#E1FF3C" strokeOpacity=".75" strokeWidth="2.2" strokeLinejoin="round" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
          <circle cx={end[0]} cy={end[1]} r="1" fill="#E1FF3C" />
        </svg>
      </div>
      <motion.img
        src={p.src} width={p.w} height={p.h} alt="" draggable={false}
        loading={eager ? 'eager' : 'lazy'} decoding="async"
        className="pointer-events-none absolute bottom-0 block max-w-none"
        style={{ ...imgStyle, width: 'auto' }}
        initial={reduce ? false : { opacity: 0, y: '5%' }}
        whileInView={{ opacity: 1, y: '0%' }}
        viewport={{ once: true }}
        transition={{ duration: 1.1, ease: EASE }}
      />
    </>
  );
}

/* ------------------------------------------------------------------ wide 16:10 (hero, card, share) */

function Wide({ c, w, ratio, compact, eager }: { c: Course; w: number; ratio: string; compact?: boolean; eager?: boolean }) {
  const look = useLook(c);
  const pose = poseFor(c);
  const left = pose === 'point'; // professor on the left, text on the right
  const book = c.kind === 'book';
  const facts = compact ? [] : factsFor(c);
  const plateW = compact ? 40 : book ? 44 : 40;
  const pad = compact ? 5.5 : 4.6;
  const textW = 100 - plateW - pad * 2 + (left ? 0 : 2);

  const imgH: Record<Pose, string> = compact
    ? { arms: '94%', point: '92%', present: '86%' }
    : { arms: '93%', point: '92%', present: '84%' };
  const imgX: Record<Pose, CSSProperties> = compact
    ? { arms: { right: cq(7) }, point: { left: cq(6) }, present: { right: cq(-1) } }
    : { arms: { right: cq(8.5) }, point: { left: cq(8) }, present: { right: cq(book ? -1 : 1) } };

  return (
    <div className="relative overflow-hidden" style={{ aspectRatio: ratio, background: look.t.bg, color: look.t.fg }}>
      {look.t.bg === '#FBFBF8' && <div className="pointer-events-none absolute inset-0 z-30 ring-1 ring-inset ring-line" aria-hidden="true" />}

      <Figure
        c={c} pose={pose} eager={eager}
        plateStyle={{ top: 0, bottom: 0, width: cq(plateW), background: look.plate, [left ? 'left' : 'right']: 0 }}
        imgStyle={{ height: imgH[pose], zIndex: 2, ...imgX[pose] }}
      />

      {book && !compact && w > 0 && (
        <div className="absolute z-[3]" style={{ left: cq(50), top: '21%' }} aria-hidden="true">
          <Book3D c={c} w={Math.round(w * 0.13)} jacket={jacketFor(c)} />
        </div>
      )}

      {/* ticker code on the plate */}
      {!compact && <div className="mono absolute z-[1] text-white/70" style={{ top: cq(pad * 0.9), [left ? 'left' : 'right']: cq(pad * 0.9), fontSize: fs(compact ? 2.5 : 1.15, compact ? 9 : 10) }}>
        {c.code}
      </div>}

      {/* type */}
      <div className="absolute inset-y-0 z-[1] flex flex-col justify-between" style={{ [left ? 'right' : 'left']: cq(pad), width: cq(textW), paddingBlock: cq(pad * 0.85) }}>
        {compact ? (
          <span className="mono" style={{ fontSize: fs(2.7, 10), color: look.soft }}>{examLabel(c)}</span>
        ) : (
          <div className="[&_svg]:h-[3.4cqw]"><NameLine c={c} mark={3.4} name={[1.55, 11]} sub={[1.15, 10]} look={look} /></div>
        )}

        <div className="flex flex-col" style={{ gap: cq(compact ? 1.6 : 1.3) }}>
          {!compact && (
            <span className="mono flex items-center" style={{ fontSize: fs(1.25, 10), gap: cq(1), color: look.soft }}>
              <span style={{ width: cq(2.6), height: 2, background: look.t.acc }} />
              {examLabel(c)}
            </span>
          )}
          <Sym c={c} size={symSize(c, compact ? 21 : book ? 16 : 18.5)} />
          <span className="h block" style={{ fontSize: fs(compact ? 3.4 : book ? 2.6 : 3, 12), lineHeight: 1.05, maxWidth: cq(compact ? textW : textW - 2), marginTop: cq(compact ? 0.4 : 0.6), ...(compact ? { display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' } : {}) }}>
            {titleFor(c)}
          </span>
        </div>

        <div className="flex flex-col" style={{ gap: cq(1.8) }}>
          {facts.length > 0 && (
            <dl className="m-0 grid" style={{ gridTemplateColumns: `repeat(${facts.length}, minmax(0, 1fr))`, maxWidth: cq(book ? textW - 2 : textW) }}>
              {facts.map(([k, v], i) => (
                <div key={k} className="flex flex-col" style={{ gap: cq(0.45), paddingInline: i ? cq(1.3) : `0 ${cq(1.3)}`, borderLeft: i ? `1px solid ${look.rule}` : undefined }}>
                  <dt className="mono" style={{ fontSize: fs(0.95, 9), color: look.soft }}>{k}</dt>
                  <dd className="m-0 font-bold" style={{ fontSize: fs(1.55, 11), lineHeight: 1.15 }}>{v}</dd>
                </div>
              ))}
            </dl>
          )}
          <div style={{ borderTop: compact ? undefined : `1px solid ${look.rule}`, paddingTop: compact ? 0 : cq(1.4) }}>
            <Price c={c} size={compact ? 4.6 : 3.5} min={compact ? 14 : 16} look={look} />
          </div>
          {compact && (
            <span className="font-bold" style={{ fontSize: fs(2.3, 10), color: look.soft, marginTop: cq(-0.6) }}>Prof. Rahul Malkan</span>
          )}
        </div>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ tall, about 4:5 (hero under 600px) */

function Tall({ c, w }: { c: Course; w: number }) {
  const look = useLook(c);
  const pose = poseFor(c);
  const left = pose === 'point';
  const book = c.kind === 'book';
  const facts = factsFor(c);
  const pad = 6;
  const fig = 46;

  // fill the plate when the fact column makes the row tall, capped so he never outgrows it
  const imgH: Record<Pose, number> = { arms: 70, point: 66, present: 57 };
  const imgMax: Record<Pose, number> = { arms: 84, point: 84, present: 66 };
  const imgX: Record<Pose, CSSProperties> = { arms: { right: cq(6) }, point: { left: cq(7) }, present: { right: cq(-2) } };

  return (
    <div className="relative flex flex-col overflow-hidden" style={{ background: look.t.bg, color: look.t.fg }}>
      {look.t.bg === '#FBFBF8' && <div className="pointer-events-none absolute inset-0 z-30 ring-1 ring-inset ring-line" aria-hidden="true" />}

      <div className="relative z-[1] flex flex-col" style={{ padding: `${cq(pad)} ${cq(pad)} 0` }}>
        <div className="[&_svg]:h-[8cqw]"><NameLine c={c} mark={8} name={[3.7, 13]} sub={[2.9, 11]} look={look} /></div>
        <span className="mono flex items-center" style={{ fontSize: fs(2.8, 10), gap: cq(2), color: look.soft, marginTop: cq(9) }}>
          <span style={{ width: cq(5), height: 2, background: look.t.acc }} />
          {examLabel(c)}
        </span>
        <div style={{ marginTop: cq(3.4) }}><Sym c={c} size={symSize(c, 34)} /></div>
        <span className="h block" style={{ fontSize: fs(6, 18), lineHeight: 1.08, marginTop: cq(3.6), maxWidth: cq(88) }}>{titleFor(c)}</span>
      </div>

      <div className="relative grid" style={{ gridTemplateColumns: left ? `${cq(fig)} minmax(0, 1fr)` : `minmax(0, 1fr) ${cq(fig)}`, marginTop: cq(8) }}>
        <div className="relative z-[1] flex flex-col justify-end" style={{ order: left ? 2 : 1, gap: cq(4), padding: left ? `0 ${cq(pad)} ${cq(pad)} ${cq(5)}` : `0 ${cq(3)} ${cq(pad)} ${cq(pad)}` }}>
          {book ? (
            w > 0 && <div className="self-start" style={{ marginLeft: cq(4), marginBottom: cq(2) }} aria-hidden="true"><Book3D c={c} w={Math.round(w * 0.22)} jacket={jacketFor(c)} /></div>
          ) : (
            <dl className="m-0 flex flex-col" style={{ gap: cq(3) }}>
              {facts.map(([k, v]) => (
                <div key={k} className="flex flex-col" style={{ gap: cq(0.9) }}>
                  <dt className="mono" style={{ fontSize: fs(2.6, 10), color: look.soft }}>{k}</dt>
                  <dd className="m-0 font-bold" style={{ fontSize: fs(4.1, 14), lineHeight: 1.15 }}>{v}</dd>
                </div>
              ))}
            </dl>
          )}
          <div style={{ borderTop: `1px solid ${look.rule}`, paddingTop: cq(3) }}>
            <Price c={c} size={8} min={24} look={look} stack />
          </div>
        </div>
        <div className="relative" style={{ order: left ? 1 : 2, minHeight: cq(imgH[pose] + 6) }}>
          <Figure
            c={c} pose={pose}
            plateStyle={{ inset: 0, background: look.plate }}
            imgStyle={{ height: `min(${cq(imgMax[pose])}, max(${cq(imgH[pose])}, 93%))`, zIndex: 2, ...imgX[pose] }}
            lineStyle={{ left: '8%', top: '12%', width: '84%', height: '42%' }}
          />
        </div>
      </div>
    </div>
  );
}

export type { Size as CoursePosterSize };
