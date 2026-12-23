import { CaretDownIcon, CaretUpIcon, MagnifyingGlassIcon } from '@phosphor-icons/react';
import { AnimatePresence, motion } from 'motion/react';
import { useMemo, useState } from 'react';
import { Link, Navigate, useSearchParams } from 'react-router';
import { CourseCard, PageHero, kindLabel } from '../components/Bits';
import { COURSES, type Course, inr, priceLabel } from '../data/catalog';
import { Arrow, EASE } from '../lib/motion';

const EXAM_OPTS = ['All', 'CFA', 'CA Final', 'CA Inter', 'CA Foundation', 'NISM', 'FRM'];
const KIND_OPTS: [string, string][] = [['all', 'All formats'], ['video', 'Recorded'], ['live', 'Live batch'], ['book', 'Books'], ['platform', 'RM Atom']];
type Key = 'title' | 'exam' | 'price';

export default function Courses() {
  const [sp, setSp] = useSearchParams();
  const exam = sp.get('exam') ?? 'All';
  const kind = sp.get('kind') ?? 'all';
  const [q, setQ] = useState('');
  const [view, setView] = useState<'list' | 'grid'>('grid');
  const [key, setKey] = useState<Key>('exam');
  const [dir, setDir] = useState(1);

  const set = (k: string, v: string, def: string) => {
    const n = new URLSearchParams(sp);
    v === def ? n.delete(k) : n.set(k, v);
    setSp(n, { replace: true });
  };

  const rows = useMemo(() => {
    const t = q.trim().toLowerCase();
    const val = (c: Course) => key === 'price' ? (c.status === 'Free' ? 0 : c.price?.[0] ?? 1e9) : key === 'exam' ? EXAM_OPTS.indexOf(c.exam) * 10 + ['video', 'live', 'book', 'platform'].indexOf(c.kind) : c.title.toLowerCase();
    return COURSES.filter((c) => (exam === 'All' || c.exam === exam) && (kind === 'all' || c.kind === kind) && (!t || (c.title + c.code + c.subject).toLowerCase().includes(t)))
      .sort((a, b) => (val(a) > val(b) ? 1 : val(a) < val(b) ? -1 : 0) * dir);
  }, [exam, kind, q, key, dir]);

  const sortBy = (k: Key) => { if (k === key) setDir(-dir); else { setKey(k); setDir(1); } };
  const Sort = ({ k, children, right }: { k: Key; children: string; right?: boolean }) => (
    <button className={`flex items-center gap-1 hover:text-ink ${right ? 'justify-end' : ''}`} onClick={() => sortBy(k)}>
      {children}{k === key && (dir > 0 ? <CaretUpIcon size={12} weight="bold" /> : <CaretDownIcon size={12} weight="bold" />)}
    </button>
  );

  if (kind === 'live') return <Navigate to="/live" replace />;

  return (
    <>
      <PageHero title="Find your" accent="course." side={<ExamBars />}>
        <p className="max-w-[52ch] text-[19px] leading-relaxed text-ink-2">Every course, live batch and book in one place. Filter by exam and format, then open any one for the full syllabus.</p>
      </PageHero>

      <section className="sticky top-[88px] z-30 px-3">
        <div className="wrap !px-0">
          <div className="bg-card ring-1 ring-line flex flex-col gap-3 rounded-[28px] p-3 ring-1 ring-line md:p-4">
            <div className="no-scrollbar flex items-center gap-2 overflow-x-auto">
              {EXAM_OPTS.map((o) => <button key={o} className="chip shrink-0 !min-h-[40px]" aria-pressed={exam === o} onClick={() => set('exam', o, 'All')}>{o}</button>)}
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <div className="no-scrollbar flex items-center gap-2 overflow-x-auto">
                {KIND_OPTS.map(([k, l]) => k === 'live'
                  // Live batches are listed on their own page, with start dates from the admin panel.
                  ? <Link key={k} to="/live" className="chip shrink-0 !min-h-[40px] no-underline">{l}</Link>
                  : <button key={k} className="chip shrink-0 !min-h-[40px]" aria-pressed={kind === k} onClick={() => set('kind', k, 'all')}>{l}</button>)}
              </div>
              <div className="ml-auto flex items-center gap-2">
                <label className="relative">
                  <MagnifyingGlassIcon size={16} weight="bold" className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-3" aria-hidden="true" />
                  <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Name or code" aria-label="Filter courses" className="h-[40px] w-[190px] rounded-[16px] bg-ink/[.06] pl-10 pr-4 text-[15px] text-ink outline-none ring-1 ring-line-2 placeholder:text-ink-3 focus:ring-brand" />
                </label>
                <div className="flex rounded-full bg-ink/[.06] p-1 ring-1 ring-line" role="group" aria-label="View">
                  {(['grid', 'list'] as const).map((v) => <button key={v} aria-pressed={view === v} onClick={() => setView(v)} className={`rounded-full px-4 py-1.5 text-[13px] font-bold capitalize transition-colors ${view === v ? 'bg-ink text-white' : 'text-ink-2'}`}>{v}</button>)}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="py-12">
        <div className="wrap">
          <div className="mb-5 flex items-center justify-between text-[14px] text-ink-3">
            <span><b className="text-ink">{rows.length}</b> results</span>
            {(exam !== 'All' || kind !== 'all' || q) && <button className="ul font-bold text-brand" onClick={() => { setQ(''); setSp(new URLSearchParams(), { replace: true }); }}>Reset filters</button>}
          </div>

          {rows.length === 0 && (
            <div className="rounded-[28px] bg-card p-14 text-center">
              <div className="d text-[36px]">Nothing matches that.</div>
              <p className="mt-3 text-ink-2">Try fewer filters, or <Link className="ul font-bold text-brand" to="/contact">tell us what you need</Link>.</p>
            </div>
          )}

          {view === 'list' && rows.length > 0 && (
            <div className="overflow-hidden rounded-[28px] bg-card ring-1 ring-line">
              <div className="hidden grid-cols-[1fr_160px_130px_170px_52px] gap-4 px-7 py-4 text-[13px] font-bold text-ink-3 md:grid">
                <Sort k="title">Course</Sort>
                <Sort k="exam">Exam</Sort>
                <span>Format</span>
                <Sort k="price" right>Price</Sort>
                <span />
              </div>
              <AnimatePresence initial={false}>
                {rows.map((c) => (
                  <motion.div key={c.slug} layout initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.35, ease: EASE }}>
                    <Link to={`/courses/${c.slug}`} className="group grid grid-cols-[1fr_auto] items-center gap-4 border-t border-line px-5 py-5 no-underline transition-colors hover:bg-ink/[.06] md:grid-cols-[1fr_160px_130px_170px_52px] md:px-7">
                      <span className="min-w-0">
                        <span className="block text-[17px] font-bold">{c.title}</span>
                        <span className="mt-1 block truncate text-[14px] text-ink-3 md:hidden">{c.exam}, {priceLabel(c)}</span>
                        <span className="mt-1 hidden truncate text-[14px] text-ink-3 md:block">{c.blurb}</span>
                      </span>
                      <span className="hidden text-[15px] text-ink-2 md:block">{c.exam}</span>
                      <span className="hidden md:block"><span className="tag">{kindLabel(c)}</span></span>
                      <span className="num hidden text-right md:block">
                        <span className={`font-bold ${c.status === 'Free' ? 'text-brand' : ''}`}>{priceLabel(c)}</span>
                        {c.off && <span className="block text-[12.5px] text-brand">{c.off}</span>}
                        {c.mrp && <span className="block text-[12.5px] text-ink-3 line-through">{inr(c.mrp)}</span>}
                      </span>
                      <span className="grid h-10 w-10 place-items-center rounded-full bg-ink/[.06] transition-colors duration-300 group-hover:bg-brand group-hover:text-white"><Arrow size={16} className="" /></span>
                    </Link>
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>
          )}

          {view === 'grid' && (
            <motion.div layout className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              <AnimatePresence>
                {rows.map((c) => (
                  <motion.div key={c.slug} layout initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.96 }} transition={{ duration: 0.4, ease: EASE }}>
                    <CourseCard c={c} />
                  </motion.div>
                ))}
              </AnimatePresence>
            </motion.div>
          )}

          <p className="mt-8 max-w-[80ch] text-[14px] text-ink-3">Prices exclude GST. A “from” price means the course has more than one mode (Google Drive with PDF notes, or with printed notes); pick yours on the course page. CFA® courses run on RM Atom, our study platform.</p>
        </div>
      </section>
    </>
  );
}

function ExamBars() {
  const ex = EXAM_OPTS.slice(1);
  const counts = ex.map((e) => COURSES.filter((c) => c.exam === e).length);
  const max = Math.max(...counts);
  return (
    <div className="hidden rounded-[28px] bg-card p-7 ring-1 ring-line lg:block" aria-label="Courses per exam">
      <div className="mb-6 flex justify-between text-[14px] font-bold text-ink-3"><span>Products per exam</span><span className="num">{COURSES.length} in all</span></div>
      <div className="flex h-[220px] items-end gap-3">
        {ex.map((e, i) => (
          <Link key={e} to={`/courses?exam=${encodeURIComponent(e)}`} className="group flex h-full flex-1 flex-col items-center justify-end gap-2 no-underline">
            <span className="num text-[13px] font-bold">{counts[i]}</span>
            <motion.span
              className={`w-full rounded-t-[10px] transition-colors ${i < 3 ? 'bg-brand group-hover:bg-brand' : 'bg-ink/15 group-hover:bg-ink/30'}`}
              initial={{ height: 0 }} animate={{ height: `${(counts[i] / max) * 78}%` }} transition={{ delay: 0.3 + i * 0.07, duration: 0.9, ease: EASE }}
            />
            <span className="text-center text-[11.5px] font-bold leading-tight text-ink-3">{e.replace('CA ', 'CA ')}</span>
          </Link>
        ))}
      </div>
    </div>
  );
}
