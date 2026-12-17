import { DownloadSimpleIcon, FilePdfIcon, PlayIcon, TelegramLogoIcon, YoutubeLogoIcon } from '@phosphor-icons/react';
import { AnimatePresence, motion } from 'motion/react';
import { useState } from 'react';
import { Link } from 'react-router';
import { PageHero } from '../components/Bits';
import { FREE, SOCIAL } from '../data/catalog';
import { Arrow, ArrowUR, EASE, Reveal } from '../lib/motion';

const TYPES = ['All', 'Text book', 'Compiler', 'Revision', 'Group'];
const EXAMS = ['All', 'CA Final', 'CA Inter', 'CA Foundation'];

export default function Free() {
  const [type, setType] = useState('All');
  const [exam, setExam] = useState('All');
  const list = FREE.filter((f) => (type === 'All' || f.type === type) && (exam === 'All' || f.exam === exam || f.exam === 'All'));
  const pdfs = FREE.filter((f) => f.href.toLowerCase().endsWith('.pdf')).length;

  return (
    <>
      <PageHero
        title="Free to learn."
        accent="Free to keep."
        side={
          <div className="relative hidden h-[320px] lg:block" aria-hidden="true">
            {[0, 1, 2].map((i) => (
              <motion.div key={i} className="absolute left-1/2 top-1/2 h-[260px] w-[200px] rounded-[10px] bg-paper p-5 text-ink shadow-[0_30px_50px_-24px_rgba(12,12,16,.45)]"
                initial={{ x: '-50%', y: '-40%', rotate: 0, opacity: 0 }} animate={{ x: `${-50 + (i - 1) * 36}%`, y: '-50%', rotate: (i - 1) * 9, opacity: 1 }} transition={{ delay: 0.3 + i * 0.12, duration: 1, ease: EASE }}>
                <div className="text-[11px] font-bold text-brand-dk">PDF</div>
                <div className="d mt-3 text-[30px] leading-none">{['FR', 'AFM', 'AA'][i]}</div>
                <div className="mt-2 text-[11px] font-bold text-ink/50">{['Compiler 4.0', 'Text book', 'Compiler 5.0'][i]}</div>
              </motion.div>
            ))}
          </div>
        }
      >
        <p className="max-w-[48ch] text-[19px] leading-relaxed text-ink-2">{pdfs} text books and compilers, the same ones the courses use, plus revision lectures and Telegram groups.</p>
      </PageHero>

      <section className="pb-[clamp(56px,8vw,96px)]">
        <div className="wrap flex flex-col gap-8">
          <div className="flex flex-col gap-3">
            <div className="no-scrollbar flex items-center gap-2 overflow-x-auto">{TYPES.map((t) => <button key={t} className="chip shrink-0 !min-h-[40px]" aria-pressed={type === t} onClick={() => setType(t)}>{t}</button>)}</div>
            <div className="no-scrollbar flex items-center gap-2 overflow-x-auto">{EXAMS.map((t) => <button key={t} className="chip shrink-0 !min-h-[40px]" aria-pressed={exam === t} onClick={() => setExam(t)}>{t === 'All' ? 'Every exam' : t}</button>)}</div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <AnimatePresence mode="popLayout">
              {list.map((f) => {
                const pdf = f.href.toLowerCase().endsWith('.pdf');
                const group = f.type === 'Group';
                const I = pdf ? FilePdfIcon : group ? TelegramLogoIcon : PlayIcon;
                return (
                  <motion.a layout key={f.href} href={f.href} target="_blank" rel="noopener"
                    initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.96 }} transition={{ duration: 0.35, ease: EASE }}
                    className="group flex min-h-[190px] flex-col justify-between gap-6 rounded-[28px] bg-card p-6 no-underline ring-1 ring-line transition-[transform,box-shadow] duration-500 [transition-timing-function:var(--ease-out-expo)] hover:-translate-y-1 hover:ring-line-2">
                    <div className="flex items-start justify-between gap-3">
                      <span className={`grid h-12 w-12 place-items-center rounded-full ${pdf ? 'bg-brand/10 text-brand' : 'bg-ink/[.06] text-ink'}`}><I size={22} weight="fill" /></span>
                      <span className="tag">{f.exam === 'All' ? 'All CA' : f.exam}</span>
                    </div>
                    <div>
                      <div className="text-[18px] font-bold leading-snug">{f.title}</div>
                      <div className="mt-3 flex items-center justify-between">
                        <span className="text-[14px] text-ink-3">{f.type}</span>
                        <span className="flex items-center gap-1.5 text-[14px] font-bold text-brand">
                          {pdf ? <>Download <DownloadSimpleIcon size={15} weight="bold" className="transition-transform group-hover:translate-y-0.5" /></> : <>{group ? 'Join' : 'Watch'} <ArrowUR size={14} /></>}
                        </span>
                      </div>
                    </div>
                  </motion.a>
                );
              })}
            </AnimatePresence>
          </div>
        </div>
      </section>

      <section className="pb-[clamp(64px,9vw,120px)]">
        <div className="wrap grid gap-5 md:grid-cols-[1.2fr_1fr]">
          <Reveal>
            <a href={SOCIAL.youtube} target="_blank" rel="noopener" className="group flex h-full min-h-[300px] flex-col justify-between gap-10 rounded-[28px] bg-brand p-8 text-white no-underline md:p-10">
              <YoutubeLogoIcon size={40} weight="fill" />
              <span className="d max-w-[16ch] text-[clamp(32px,3.6vw,52px)]">Lectures and revision, free on YouTube.</span>
              <span className="flex items-center gap-2 font-bold">Open the channel <ArrowUR /></span>
            </a>
          </Reveal>
          <Reveal delay={0.08}>
            <Link to="/courses" className="group flex h-full min-h-[300px] flex-col justify-between gap-10 rounded-[28px] bg-paper-2 p-8 no-underline md:p-10">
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
