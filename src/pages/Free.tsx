import { BooksIcon, ListBulletsIcon, YoutubeLogoIcon } from '@phosphor-icons/react';
import { useReducedMotion } from 'motion/react';
import { useEffect, useState } from 'react';
import { Link } from 'react-router';
import { fileSize, getFreeFiles } from '../lib/api';
import { SOCIAL, SUPER5 } from '../data/catalog';
import { Arrow, ArrowUR, Reveal, Words } from '../lib/motion';
import FreeHero from '../components/free/FreeHero';
import DriveCabinet from '../components/free/DriveCabinet';
import Super5 from '../components/free/Super5';
import Bay from '../components/free/Shelf';
import { FileList, Tickets } from '../components/free/Loose';
import { EXTRAS, FALLBACK, type Item, isPdf, knownBytes, knownSize } from '../components/free/data';

const TYPES = ['All', 'Text book', 'Compiler', 'Revision', 'Group'];
const EXAMS = ['All', 'CA Final', 'CA Inter', 'CA Foundation'];
type View = 'shelf' | 'list';

export default function Free() {
  const reduce = useReducedMotion();
  const [type, setType] = useState('All');
  const [exam, setExam] = useState('All');
  const [view, setView] = useState<View>('shelf');
  const [files, setFiles] = useState<Item[]>(FALLBACK);

  useEffect(() => {
    const ctrl = new AbortController();
    getFreeFiles(ctrl.signal)
      .then((rows) => {
        const live: Item[] = rows
          .filter((r) => r.url && r.title && r.url !== SUPER5.href) // the marathon notes have their own section
          .map((r) => ({
            exam: r.exam || 'All',
            type: r.type || 'Text book',
            title: r.title,
            href: r.url,
            size: fileSize(r.size) || knownSize(r.url) || undefined,
            bytes: r.size || knownBytes(r.url) || undefined,
          }));
        if (live.length) setFiles([...live, ...EXTRAS.filter((x) => !live.some((l) => l.href === x.href))]);
      })
      .catch(() => { /* keep the build-time list */ });
    return () => ctrl.abort();
  }, []);

  // New exams or types added in the admin get their own chip.
  const types = [...TYPES, ...new Set(files.map((f) => f.type).filter((t) => !TYPES.includes(t)))];
  const exams = [...EXAMS, ...new Set(files.map((f) => f.exam).filter((t) => !EXAMS.includes(t)))];
  const list = files.filter((f) => (type === 'All' || f.type === type) && (exam === 'All' || f.exam === exam || f.exam === 'All'));

  // shelf view: PDFs stand on their exam's shelf, everything else goes on the desk as a ticket
  const onShelf = (f: Item) => isPdf(f) && f.exam !== 'All';
  const bays = exams.filter((e) => e !== 'All').map((e) => ({ exam: e, books: list.filter((f) => onShelf(f) && f.exam === e) })).filter((b) => b.books.length);
  const loose = list.filter((f) => !onShelf(f));

  const browse = () => document.getElementById('library')?.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
  const reset = () => { setType('All'); setExam('All'); };

  return (
    <>
      <FreeHero files={files} onBrowse={browse} />

      <Super5 />

      <DriveCabinet />

      <section id="library" className="fl-dark scroll-mt-6 bg-brand-dk pb-[clamp(72px,9vw,128px)] pt-[clamp(40px,6vw,88px)] text-paper">
        <div className="wrap flex flex-col gap-12">
          <h2 className="d text-[clamp(48px,6.6vw,104px)]">
            <Words inView text="Take any book" stagger={0.04} /><br /><span className="text-paper/55"><Words inView text="off the shelf." delay={0.15} stagger={0.04} /></span>
          </h2>

          <div className="flex flex-col gap-5 border-y border-paper/15 py-5 lg:flex-row lg:items-start lg:justify-between">
            <div className="flex min-w-0 flex-col gap-3">
              <div role="group" aria-label="Kind" className="no-scrollbar -mx-5 flex items-center gap-2 overflow-x-auto px-5 md:mx-0 md:px-0" data-lenis-prevent>
                {types.map((t) => <button key={t} className="fl-chip shrink-0" aria-pressed={type === t} onClick={() => setType(t)}>{t === 'All' ? 'Everything' : t}</button>)}
              </div>
              <div role="group" aria-label="Exam" className="no-scrollbar -mx-5 flex items-center gap-2 overflow-x-auto px-5 md:mx-0 md:px-0" data-lenis-prevent>
                {exams.map((t) => <button key={t} className="fl-chip shrink-0" aria-pressed={exam === t} onClick={() => setExam(t)}>{t === 'All' ? 'Every exam' : t}</button>)}
              </div>
            </div>
            <div className="flex items-center justify-between gap-5 lg:flex-col lg:items-end">
              <div role="group" aria-label="View" className="fl-seg">
                <button aria-pressed={view === 'shelf'} onClick={() => setView('shelf')}><BooksIcon size={18} weight="bold" aria-hidden="true" />Shelf</button>
                <button aria-pressed={view === 'list'} onClick={() => setView('list')}><ListBulletsIcon size={18} weight="bold" aria-hidden="true" />List</button>
              </div>
              <span className="num text-[14px] text-paper/60" aria-live="polite">Showing {list.length} of {files.length}</span>
            </div>
          </div>

          {list.length === 0 ? (
            <div className="flex flex-col items-start gap-5 rounded-[20px] border border-dashed border-paper/25 p-8 md:p-12">
              <p className="h text-[clamp(24px,2.6vw,34px)]">Nothing here for that pick yet.</p>
              <p className="max-w-[48ch] text-paper/70">New books are added from time to time. Try every exam, or another kind of file.</p>
              <button className="btn light s" onClick={reset}>Show everything</button>
            </div>
          ) : view === 'shelf' ? (
            <div className="flex flex-col gap-[clamp(64px,8vw,112px)]">
              {bays.map((b) => <Bay key={b.exam} exam={b.exam} books={b.books} />)}
              <Tickets items={loose} />
            </div>
          ) : (
            <FileList items={list} />
          )}
        </div>
      </section>

      <section className="py-[clamp(64px,9vw,120px)]">
        <div className="wrap grid gap-5 md:grid-cols-[1.2fr_1fr]">
          <Reveal>
            <a href={SOCIAL.youtube} target="_blank" rel="noopener" className="group flex h-full min-h-[300px] flex-col justify-between gap-10 rounded-[20px] bg-brand p-8 text-white no-underline md:p-10">
              <YoutubeLogoIcon size={40} weight="fill" />
              <span className="d max-w-[16ch] text-[clamp(32px,3.6vw,52px)]">Lectures and revision, free on YouTube.</span>
              <span className="flex items-center gap-2 font-bold">Open the channel <ArrowUR /></span>
            </a>
          </Reveal>
          <Reveal delay={0.08}>
            <Link to="/courses" className="group flex h-full min-h-[300px] flex-col justify-between gap-10 rounded-[20px] bg-paper-2 p-8 no-underline md:p-10">
              <span className="text-[15px] font-bold text-ink-3">Liked the notes?</span>
              <span className="d max-w-[14ch] text-[clamp(32px,3.6vw,52px)]">Go deeper with the full course.</span>
              <span className="flex items-center gap-2 font-bold text-brand">Explore courses <Arrow /></span>
            </Link>
          </Reveal>
        </div>
      </section>
    </>
  );
}
