import { LOGO_M, LOGO_PEN, LOGO_R, LOGO_VIEWBOX } from './logoPaths';

// The Rahul Malkan mark (Wing): arch R, rising strokes, pen.
// paper:  petrol R, ink M (on light surfaces)
// petrol: lime R, white M (on petrol or ink)
// lime:   petrol R, ink M (on the lime highlighter)
const TONES = {
  paper: { r: 'var(--color-brand)', m: 'var(--color-ink)' },
  petrol: { r: 'var(--color-hi)', m: 'var(--color-paper)' },
  lime: { r: 'var(--color-brand)', m: 'var(--color-ink)' },
} as const;

export default function RMMark({ tone = 'paper', className = '' }: { tone?: keyof typeof TONES; className?: string }) {
  const t = TONES[tone];
  return (
    <svg viewBox={LOGO_VIEWBOX} className={className} aria-hidden="true" focusable="false">
      <path d={LOGO_R} style={{ fill: t.r }} />
      <path d={LOGO_M} style={{ fill: t.m }} />
      <path d={LOGO_PEN} style={{ fill: t.m, transformBox: 'fill-box', transformOrigin: 'bottom left' }} className="transition-transform duration-500 ease-out group-hover:-translate-y-[4%] group-hover:translate-x-[3%] group-hover:-rotate-6" />
    </svg>
  );
}
