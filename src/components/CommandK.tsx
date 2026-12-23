import { ArrowUpRightIcon, MagnifyingGlassIcon } from '@phosphor-icons/react';
import { AnimatePresence, motion } from 'motion/react';
import { createContext, type ReactNode, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router';
import { COURSES, FREE, SUPER5, priceLabel } from '../data/catalog';
import { EASE } from '../lib/motion';

type Ctx = { open: () => void };
const K = createContext<Ctx>({ open: () => {} });
export const useCommandK = () => useContext(K);

type Item = { group: string; label: string; meta: string; go: string; external?: boolean };

const PAGES: Item[] = [
  { group: 'Pages', label: 'All courses', meta: 'Screener', go: '/courses' },
  { group: 'Pages', label: 'Live batches', meta: 'Classroom and online', go: '/live' },
  { group: 'Pages', label: 'Free library', meta: 'PDFs, groups', go: '/free-material' },
  { group: 'Pages', label: 'About Prof. Malkan', meta: 'Faculty', go: '/about' },
  { group: 'Pages', label: 'Contact', meta: 'Call, WhatsApp, visit', go: '/contact' },
];

const ALL: Item[] = [
  ...COURSES.map((c) => ({
    group: c.kind === 'book' ? 'Books' : 'Courses',
    label: c.title,
    meta: priceLabel(c),
    go: `/courses/${c.slug}`,
  })),
  { group: 'Free', label: SUPER5.title, meta: SUPER5.subject, go: SUPER5.href, external: true },
  ...FREE.map((f) => ({ group: 'Free', label: f.title, meta: f.exam === 'All' ? f.type : `${f.exam}, ${f.type}`, go: f.href, external: true })),
  ...PAGES,
];

export function CommandKProvider({ children }: { children: ReactNode }) {
  const [on, setOn] = useState(false);
  const [q, setQ] = useState('');
  const [i, setI] = useState(0);
  const nav = useNavigate();
  const input = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const open = useCallback(() => { setQ(''); setI(0); setOn(true); }, []);

  useEffect(() => {
    const k = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); on ? setOn(false) : open(); }
      else if (e.key === '/' && !on && !(e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement)) { e.preventDefault(); open(); }
    };
    window.addEventListener('keydown', k);
    return () => window.removeEventListener('keydown', k);
  }, [on, open]);

  useEffect(() => {
    if (on) { setTimeout(() => input.current?.focus(), 20); document.documentElement.style.overflow = 'hidden'; }
    else document.documentElement.style.overflow = '';
  }, [on]);

  const hits = useMemo(() => {
    const t = q.trim().toLowerCase();
    if (!t) return [...ALL.filter((x) => x.group === 'Courses').slice(0, 6), ...PAGES];
    const words = t.split(/\s+/);
    return ALL.filter((x) => words.every((w) => (x.label + ' ' + x.meta + ' ' + x.group).toLowerCase().includes(w))).slice(0, 12);
  }, [q]);

  useEffect(() => { listRef.current?.querySelector(`[data-i="${i}"]`)?.scrollIntoView({ block: 'nearest' }); }, [i]);

  const go = (x: Item) => {
    setOn(false);
    if (x.external) window.open(x.go, '_blank', 'noopener');
    else nav(x.go);
  };

  let lastGroup = '';
  return (
    <K.Provider value={{ open }}>
      {children}
      <AnimatePresence>
        {on && (
          <motion.div
            className="fixed inset-0 z-[100] flex items-start justify-center px-4 pt-[12vh]"
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.2 }}
            onMouseDown={(e) => { if (e.target === e.currentTarget) setOn(false); }}
            style={{ background: 'rgba(8,11,21,.7)', backdropFilter: 'blur(6px)' }}
            data-lenis-prevent
          >
            <motion.div
              role="dialog" aria-modal="true" aria-label="Search the site"
              className="w-full max-w-[640px] overflow-hidden rounded-[28px] bg-card ring-1 ring-line-2 shadow-[0_40px_80px_-30px_rgba(12,12,16,.45)]"
              initial={{ y: 24, scale: 0.97 }} animate={{ y: 0, scale: 1 }} exit={{ y: 12, scale: 0.98 }} transition={{ duration: 0.35, ease: EASE }}
            >
              <div className="flex items-center gap-3 border-b border-line px-5">
                <MagnifyingGlassIcon size={20} weight="bold" className="text-ink-2" aria-hidden="true" />
                <input
                  ref={input} value={q} aria-label="Search courses, books and free notes"
                  onChange={(e) => { setQ(e.target.value); setI(0); }}
                  onKeyDown={(e) => {
                    if (e.key === 'ArrowDown') { e.preventDefault(); setI((v) => Math.min(hits.length - 1, v + 1)); }
                    else if (e.key === 'ArrowUp') { e.preventDefault(); setI((v) => Math.max(0, v - 1)); }
                    else if (e.key === 'Enter' && hits[i]) go(hits[i]);
                    else if (e.key === 'Escape') setOn(false);
                  }}
                  placeholder="Search FR, AFM, compiler, live batch…"
                  className="h-16 flex-1 bg-transparent text-[18px] outline-none placeholder:text-ink-3"
                />
                <kbd className="rounded-[10px] bg-ink/[.06] px-2 py-1 text-[11px] font-bold text-ink-3">Esc</kbd>
              </div>
              <div ref={listRef} className="max-h-[52vh] overflow-y-auto p-2">
                {hits.length === 0 && <div className="px-4 py-10 text-center text-ink-3">Nothing matches “{q}”. Try FR, AFM, Inter or compiler.</div>}
                {hits.map((x, n) => {
                  const head = x.group !== lastGroup ? (lastGroup = x.group) : null;
                  return (
                    <div key={x.group + x.label}>
                      {head && <div className="px-3 pb-1 pt-3 text-[13px] font-bold text-ink-3">{head}</div>}
                      <button
                        data-i={n}
                        onMouseMove={() => setI(n)} onClick={() => go(x)}
                        className={`flex w-full items-center justify-between gap-4 rounded-[16px] px-3 py-3 text-left transition-colors ${n === i ? 'bg-ink/[.06]' : ''}`}
                      >
                        <span className="font-semibold">{x.label}</span>
                        <span className="num flex shrink-0 items-center gap-1 text-[13px] font-bold text-brand">{x.meta}{x.external && <ArrowUpRightIcon size={13} weight="bold" />}</span>
                      </button>
                    </div>
                  );
                })}
              </div>
              <div className="flex gap-4 border-t border-line bg-paper-2 px-5 py-3 text-[12px] font-bold text-ink-3">
                <span>↑↓ move</span><span>↵ open</span><span className="ml-auto">⌘K or / anywhere</span>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </K.Provider>
  );
}
