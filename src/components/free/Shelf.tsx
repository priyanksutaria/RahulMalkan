import { AnimatePresence, motion, useMotionValue, useReducedMotion, useScroll, useSpring, useTransform } from 'motion/react';
import { useEffect, useRef, useState } from 'react';
import { tone } from '../Bits';
import RMMark from '../RMMark';
import { bookCode, bookHeight, bookTone, coverLine, type Item, mb, onBand, plainTitle, shade, thickness, volume } from './data';

/** Spine text: the compiler band already shows the volume, so leave it off the spine. */
const spineLine = (b: Item) => coverLine(b).replace(/,\s*vol(?:ume)?\.?\s*[IVX\d]+$/i, '');
import Stand from './Stand';

export function useSmall(q = '(max-width: 767px)') {
  const [s, setS] = useState(() => typeof window !== 'undefined' && matchMedia(q).matches);
  useEffect(() => {
    const m = matchMedia(q);
    const f = () => setS(m.matches);
    m.addEventListener('change', f);
    return () => m.removeEventListener('change', f);
  }, [q]);
  return s;
}

/** One bay of the library: an exam's books standing on a shelf, and the picked one open on the stand. */
export default function Bay({ exam, books }: { exam: string; books: Item[] }) {
  const small = useSmall();
  const wide = useSmall('(min-width: 1280px)');
  const reduce = useReducedMotion();
  // peek follows the pointer; a click or tap keeps a book open (kept) until it is clicked again
  const [peek, setPeek] = useState(books[0]?.href);
  const [kept, setKept] = useState<string | null>(null);
  const sel = books.find((b) => b.href === (kept ?? peek)) ?? books[0];
  const keptBook = kept ? books.find((b) => b.href === kept) : undefined;
  const host = useRef<HTMLElement>(null);
  const choose = (href: string) => { if (kept === href) { setKept(null); setPeek(href); } else setKept(href); };

  // depth on scroll: the shelf swings up to face you as the bay arrives
  const { scrollYProgress } = useScroll({ target: host, offset: ['start end', 'start 0.3'] });
  const tx = useMotionValue(0), ty = useMotionValue(0);
  const sx = useSpring(tx, { stiffness: 70, damping: 18 }), sy = useSpring(ty, { stiffness: 70, damping: 18 });
  const tf = useTransform([scrollYProgress, sx, sy], ([p, x, y]: number[]) =>
    reduce ? 'none' : `rotateX(${(1 - p) * 26 + y * -3}deg) rotateY(${x * 7}deg) translateZ(${(p - 1) * 120}px)`);

  const scale = small ? 0.8 : wide ? 1.12 : 1;
  const depth = Math.round(208 * scale);
  const selIndex = Math.max(0, books.findIndex((b) => b.href === sel?.href));
  const total = books.reduce((a, b) => a + mb(b.bytes), 0);
  const t = tone(exam);

  return (
    <section ref={host} className="fl-bay" aria-label={`${exam} books`}>
      <div className="flex flex-wrap items-baseline gap-x-6 gap-y-2 border-t border-paper/15 pt-5">
        <h3 className="d flex items-center gap-4 text-[clamp(40px,5vw,76px)]">
          <span className="inline-block h-[.42em] w-[.42em] rounded-[6px]" style={{ background: t.bg, boxShadow: 'inset 0 0 0 1px rgb(255 255 255 / .18)' }} aria-hidden="true" />
          {exam}
        </h3>
        <span className="mono num text-paper/60">{books.length} {books.length === 1 ? 'PDF' : 'PDFs'}{total > 0 && `, ${total.toFixed(1)} MB`}</span>
      </div>

      <div className="mt-8 grid items-end gap-10 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] lg:gap-14">
        {/* the shelf */}
        <div
          data-kept={!!kept}
          className="fl-shelf relative max-md:-mx-5 max-md:overflow-x-auto max-md:overflow-y-hidden max-md:px-5 no-scrollbar"
          {...(small ? { 'data-lenis-prevent': '' } : {})}
          onPointerMove={(e) => {
            if (reduce || e.pointerType !== 'mouse') return;
            const r = e.currentTarget.getBoundingClientRect();
            tx.set(((e.clientX - r.left) / r.width) * 2 - 1);
            ty.set(((e.clientY - r.top) / r.height) * 2 - 1);
          }}
          onPointerLeave={() => { tx.set(0); ty.set(0); }}
        >
          <motion.div className="fl-3d relative w-max min-w-full pt-14" style={{ transform: tf, transformOrigin: '50% 100%' }}>
            <ul className="fl-3d relative flex items-end gap-[3px] px-[4%]" role="list">
              <AnimatePresence initial={false} mode="popLayout">
                {books.map((b, i) => (
                  <motion.li
                    key={b.href} layout="position"
                    className="fl-3d relative shrink-0"
                    style={{ width: thickness(b, scale), height: bookHeight(b, scale), transformOrigin: '50% 100%' }}
                    initial={reduce ? false : { rotateX: -90 }}
                    whileInView={{ rotateX: 0 }}
                    viewport={{ once: true, margin: '0px 0px -10% 0px' }}
                    exit={{ rotateX: -90 }}
                    transition={{ duration: 0.8, delay: reduce ? 0 : i * 0.05, ease: [0.16, 1, 0.3, 1] }}
                  >
                    <Spine
                      b={b} depth={depth} on={b.href === sel?.href} lean={i === books.length - 1 && books.length > 1}
                      shift={i > selIndex ? Math.round(depth * 0.46) : 0}
                      kept={kept === b.href}
                      onPeek={() => { if (!kept) setPeek(b.href); }}
                      onChoose={() => choose(b.href)}
                    />
                  </motion.li>
                ))}
              </AnimatePresence>
            </ul>
            <div className="fl-plank relative h-[22px]" aria-hidden="true" style={{ ['--d' as string]: `${depth + 24}px` }} />
          </motion.div>
          <p className="mt-4 flex min-h-[24px] flex-wrap items-center gap-x-3 gap-y-1 text-[13.5px] text-paper/70" aria-live="polite">
            {keptBook ? (
              <>
                <span><b className="text-paper">{plainTitle(keptBook.title)}</b> stays open.</span>
                <button type="button" className="ul font-bold text-hi" onClick={() => { setPeek(keptBook.href); setKept(null); }}>Let go</button>
              </>
            ) : (
              <span>{small ? 'Tap a book to open it on the stand.' : 'Point to preview. Click a book to keep it open, then download from the stand.'}</span>
            )}
          </p>
        </div>

        {/* the stand */}
        {sel && <Stand item={sel} />}
      </div>
    </section>
  );
}

function Spine({ b, depth, on, kept, lean, shift, onPeek, onChoose }: {
  b: Item; depth: number; on: boolean; kept: boolean; lean: boolean; shift: number;
  onPeek: () => void; onChoose: () => void;
}) {
  const c = bookTone(b);
  const spine = shade(c.bg, c.bg === '#0C0C10' ? 0 : 6);
  const code = bookCode(b.title);
  const bandFg = onBand(c.acc);
  const label = `${plainTitle(b.title)}, ${b.type}, PDF${b.size ? `, ${b.size}` : ''}. ${kept ? 'Open on the stand. Press to let go.' : 'Press to open it on the stand.'}`;
  return (
    <button
      type="button" aria-label={label} aria-pressed={kept} draggable={false}
      className="fl-book fl-3d absolute inset-0 block p-0 text-left"
      data-on={on} data-kept={kept} data-lean={lean}
      style={{ ['--d' as string]: `${depth}px`, ['--shift' as string]: `${shift}px`, ['--lean-x' as string]: `${Math.round(bookHeight(b) * 0.075)}px` }}
      onPointerEnter={(e) => { if (e.pointerType === 'mouse') onPeek(); }}
      // keyboard focus previews like a hover; Enter or Space keeps it open
      onFocus={(e) => { if (e.currentTarget.matches(':focus-visible')) onPeek(); }}
      onClick={onChoose}
    >
      {/* spine: text books are plain, compilers carry a colour band, revision books two rules */}
      <span className="fl-face fl-spine flex h-full w-full flex-col items-center justify-between overflow-hidden pb-3" style={{ background: spine, color: c.fg }}>
        {b.type === 'Compiler' ? (
          <span className="flex w-full flex-col items-center gap-1 pb-2.5 pt-3" style={{ background: c.acc, color: bandFg }}>
            <span className="d leading-none" style={{ fontSize: code.length > 2 ? 12 : 15 }}>{code}</span>
            {volume(b.title) && <span className="font-mono text-[9px] font-medium">{volume(b.title)}</span>}
          </span>
        ) : (
          <span className="flex w-full flex-col items-center gap-2 pt-3">
            {b.type === 'Revision' && <span className="block h-[2px] w-full" style={{ background: c.acc, boxShadow: `0 5px 0 ${c.acc}` }} />}
            <span className="d leading-none" style={{ fontSize: code.length > 2 ? 12 : 15 }}>{code}</span>
          </span>
        )}
        <span className="fl-vert min-h-0 flex-1 truncate py-2.5 text-[13px] font-bold opacity-85">{spineLine(b)}</span>
        {b.type !== 'Compiler' && <span className="mb-2 block h-[3px] w-[46%]" style={{ background: c.acc }} />}
        <RMMark tone={c.fg === '#FFFFFF' ? 'petrol' : 'lime'} className="h-[13px] w-auto" />
      </span>
      {/* front cover, on the right side */}
      <span className="fl-face fl-cover overflow-hidden" style={{ width: depth, background: c.bg, color: c.fg }}>
        <span className="flex h-full flex-col pb-[12%] pl-[14%] pr-[10%] pt-[12%]">
          <span className="font-mono text-[10px] uppercase tracking-[.08em] opacity-70">{b.exam}</span>
          <span className="d mt-auto" style={{ fontSize: depth * (code.length > 2 ? 0.25 : 0.32) }}>{code}</span>
          <span className="mt-1.5 text-[12px] font-bold leading-snug opacity-80">{coverLine(b)}</span>
        </span>
      </span>
      {/* back cover, on the left side */}
      <span className="fl-face fl-back" style={{ width: depth, background: shade(c.bg, 10) }} />
      {/* top edge: the pages */}
      <span className="fl-face fl-top" style={{ height: depth, ['--board' as string]: spine }} />
    </button>
  );
}
