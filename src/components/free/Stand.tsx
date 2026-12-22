import { DownloadSimpleIcon } from '@phosphor-icons/react';
import { motion, useReducedMotion } from 'motion/react';
import { useEffect, useRef, useState } from 'react';
import { bookCode, bookTone, coverLine, type Item, plainTitle, shade } from './data';

/** Left page: the endpaper in the exam colour, with the code set big. */
function LeftPage({ f }: { f: Item }) {
  const c = bookTone(f);
  return (
    <div className="fl-page-l flex h-full flex-col p-[9%]" style={{ background: c.bg, color: c.fg, ['--gutter' as string]: shade(c.bg, 30) }}>
      <span className="font-mono text-[clamp(9px,1.05vw,12px)] uppercase tracking-[.08em] opacity-70">{f.exam}</span>
      <span className="d mt-auto text-[clamp(52px,7vw,104px)]">{bookCode(f.title)}</span>
      <span className="mt-2 text-[clamp(12px,1.3vw,16px)] font-bold leading-snug opacity-80">{coverLine(f)}</span>
      <span className="mt-[10%] block h-[3px] w-[38%]" style={{ background: c.acc }} />
      <span className="mt-2 text-[clamp(11px,1.15vw,14px)] font-bold">Prof. Rahul Malkan</span>
    </div>
  );
}

/** Right page: what the file is, and the download. */
function RightPage({ f, live }: { f: Item; live: boolean }) {
  const rows: [string, string][] = [['Exam', f.exam], ['Kind', f.type]];
  const [n, unit] = (f.size ?? '').split(' ');
  return (
    <div className="fl-page-r flex h-full flex-col bg-card p-[9%] text-ink">
      <span className="h text-[clamp(17px,2vw,26px)] leading-[1.08]">{plainTitle(f.title)}</span>
      <dl className="mt-[8%] text-[clamp(12px,1.1vw,14px)]">
        {rows.map(([k, v]) => (
          <div key={k} className="flex justify-between gap-3 border-b border-dashed border-ink/20 py-[5%]">
            <dt className="text-ink-3">{k}</dt><dd className="num m-0 text-right font-bold">{v}</dd>
          </div>
        ))}
      </dl>
      <div className="mt-auto flex items-baseline gap-2 pt-3">
        <span className="d num text-[clamp(40px,4.6vw,68px)]">{n || 'PDF'}</span>
        {n && <span className="mono text-ink-3">{unit} PDF</span>}
      </div>
      <div className="mt-[6%] flex flex-col gap-2">
        {live ? (
          <a href={f.href} target="_blank" rel="noopener" className="btn s w-full !px-3 max-sm:!min-h-[42px] max-sm:!text-[14px]" aria-label={`Download ${plainTitle(f.title)}, PDF${f.size ? `, ${f.size}` : ''}, opens in a new tab`}>
            <DownloadSimpleIcon size={18} weight="bold" aria-hidden="true" />Download
          </a>
        ) : <span className="btn s w-full !px-3 max-sm:!min-h-[42px]" aria-hidden="true">Download</span>}
        <span className="text-center text-[12px] text-ink-3 max-sm:hidden">Opens in a new tab</span>
      </div>
    </div>
  );
}

/**
 * The reading stand: the picked book lies open, and a page turns over each time the pick changes.
 * The download on the right page is a real link, so this works the same by touch, mouse and keyboard.
 */
export default function Stand({ item }: { item: Item }) {
  const reduce = useReducedMotion();
  const [right, setRight] = useState(item);
  const [left, setLeft] = useState(item);
  const [leaf, setLeaf] = useState<{ from: Item; to: Item; k: number } | null>(null);
  const k = useRef(0);

  // follow the pick after a short pause, so sweeping across the shelf does not flip every page
  useEffect(() => {
    if (item.href === right.href) return;
    const t = setTimeout(() => {
      if (reduce) { setLeft(item); setRight(item); return; }
      setLeaf({ from: right, to: item, k: ++k.current });
      setRight(item);
    }, 140);
    return () => clearTimeout(t);
  }, [item, right, reduce]);

  return (
    <div className="fl-stand mx-auto w-full max-w-[560px]">
      <div className="fl-3d fl-spread relative grid aspect-[1.42] grid-cols-2">
        <div className="relative overflow-hidden rounded-l-[6px]"><LeftPage f={left} /></div>
        <div className="relative overflow-hidden rounded-r-[6px]"><RightPage f={right} live /></div>
        {leaf && (
          <div className="fl-3d pointer-events-none absolute inset-y-0 left-1/2 w-1/2" style={{ transform: 'translateZ(1px)' }}>
          <motion.div
            key={leaf.k}
            className="fl-3d fl-leaf absolute inset-0"
            initial={{ rotateY: 0 }} animate={{ rotateY: -180 }}
            transition={{ duration: 0.85, ease: [0.45, 0.05, 0.25, 1] }}
            onAnimationComplete={() => { setLeft(leaf.to); setLeaf(null); }}
            aria-hidden="true"
          >
            <div className="fl-face inset-0 overflow-hidden rounded-r-[6px]" style={{ position: 'absolute' }}><RightPage f={leaf.from} live={false} /></div>
            <div className="fl-face inset-0 overflow-hidden rounded-l-[6px]" style={{ position: 'absolute', transform: 'rotateY(180deg)' }}><LeftPage f={leaf.to} /></div>
          </motion.div>
          </div>
        )}
      </div>
      <div className="fl-ledge mx-auto h-[14px] w-[104%] -translate-x-[2%] rounded-[3px]" aria-hidden="true" />
    </div>
  );
}
