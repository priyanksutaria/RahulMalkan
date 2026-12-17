import { ArrowRightIcon, FilePdfIcon } from '@phosphor-icons/react';
import { gsap } from 'gsap';
import { useLayoutEffect, useRef } from 'react';
import { Link } from 'react-router';
import { type Course, COURSES, FREE, priceLabel } from '../data/catalog';
import { Words } from '../lib/motion';
import { Book3D } from './Bits';

const pick = (...slugs: string[]) => slugs.map((s) => COURSES.find((c) => c.slug === s)!);

function Rows({ list, light, names }: { list: Course[]; light: boolean; names?: string[] }) {
  return (
    <div className="flex flex-col">
      {list.map((c, i) => (
        <Link key={c.slug} to={`/courses/${c.slug}`} className={`group grid grid-cols-[1fr_auto_auto] items-center gap-4 border-t py-3.5 no-underline ${light ? 'border-white/20' : 'border-ink/15'}`}>
          <span className="h text-[clamp(19px,1.6vw,24px)]">{names?.[i] ?? (c.kind === 'live' ? `${c.subject}, live` : c.subject)}</span>
          <span className={`num text-[15px] font-bold ${light ? 'text-white/75' : 'text-ink/70'}`}>{c.kind === 'live' ? 'Enrolling' : priceLabel(c)}</span>
          <span className={`grid h-9 w-9 place-items-center rounded-full transition-all duration-500 group-hover:-rotate-45 ${light ? 'bg-white/10 group-hover:bg-white group-hover:text-ink' : 'bg-ink/8 group-hover:bg-ink group-hover:text-white'}`}><ArrowRightIcon size={15} weight="bold" /></span>
        </Link>
      ))}
    </div>
  );
}

function Panel({ cls, children }: { cls: string; children: React.ReactNode }) {
  return <article data-panel className={`relative flex w-full shrink-0 overflow-hidden rounded-[20px] p-7 md:p-10 lg:h-[min(76vh,720px)] lg:w-[min(84vw,1180px)] ${cls}`}>{children}</article>;
}

export default function ExamPan() {
  const wrap = useRef<HTMLElement>(null);
  const track = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const mm = gsap.matchMedia();
    mm.add('(min-width: 1024px) and (prefers-reduced-motion: no-preference)', () => {
      const t = track.current!;
      const dist = () => t.scrollWidth - window.innerWidth;
      const tween = gsap.to(t, {
        x: () => -dist(), ease: 'none',
        scrollTrigger: { trigger: wrap.current, start: 'top top', end: () => `+=${dist()}`, pin: true, scrub: 0.8, invalidateOnRefresh: true, anticipatePin: 1 },
      });
      gsap.utils.toArray<HTMLElement>('[data-par]', t).forEach((el) => {
        gsap.fromTo(el, { xPercent: 14 }, { xPercent: -14, ease: 'none', scrollTrigger: { trigger: el.closest('[data-panel]'), containerAnimation: tween, start: 'left right', end: 'right left', scrub: true } });
      });
    });
    return () => mm.revert();
  }, []);

  const cfa = pick('cfa-level-1', 'cfa-level-1-practice', 'nism', 'frm');
  const fin = pick('ca-final-fr', 'ca-final-afm', 'ca-final-fr-afm');
  const inter = pick('ca-inter-advanced-accounting', 'ca-inter-fm-sm', 'ca-inter-combo', 'live-ca-inter-g1', 'live-ca-inter-g2');
  const fnd = pick('ca-foundation-accounting', 'live-ca-foundation');
  const pdfs = FREE.filter((f) => f.href.toLowerCase().endsWith('.pdf'));

  return (
    <section ref={wrap} className="relative overflow-hidden lg:flex lg:h-screen lg:items-center">
      <div ref={track} className="flex flex-col gap-5 px-[clamp(20px,4vw,56px)] py-20 lg:w-max lg:flex-row lg:items-center lg:gap-6 lg:py-0">
        {/* intro */}
        <div className="flex shrink-0 flex-col justify-center gap-6 pb-6 lg:w-[min(36vw,520px)] lg:pb-0 lg:pr-8">
          <h2 className="d text-[clamp(56px,7.6vw,128px)]"><Words inView text="Pick your" /> <span className="text-brand"><Words inView text="exam." delay={0.12} /></span></h2>
          <p className="max-w-[34ch] text-[19px] leading-relaxed text-ink-2">One teacher for CFA® and every CA level. Online, live, or in the Kandivali classroom.</p>
        </div>

        <Panel cls="bg-brand text-white">
          <div className="relative z-10 flex w-full flex-col lg:w-[56%]">
            <span className="mono text-white/70">7-day free trial, no card</span>
            <h3 className="d mt-4 text-[clamp(64px,8vw,132px)]">CFA® L1</h3>
            <p className="mt-4 max-w-[38ch] text-[18px] leading-relaxed text-white/80">The full Level I course: lectures, notes and mind maps, 75 MCQs a reading, subject and full mocks.</p>
            <div className="mt-auto pt-8"><Rows list={cfa} light names={['Full course, Pro or Elite', 'Practice pack', 'NISM practice', 'FRM® Part I']} /></div>
          </div>
          <img data-par src="/rm-point.webp" alt="" loading="lazy" className="pointer-events-none absolute bottom-0 right-[4%] hidden h-[86%] w-auto lg:block" />
        </Panel>

        <Panel cls="bg-ink text-white">
          <div className="relative z-10 flex w-full flex-col lg:w-[56%]">
            <span className="mono text-white/60">{fin.length} courses</span>
            <h3 className="d mt-4 text-[clamp(64px,8vw,132px)]">CA Final</h3>
            <p className="mt-4 max-w-[36ch] text-[18px] leading-relaxed text-white/70">Financial Reporting and AFM, the two papers he is known for.</p>
            <div className="mt-auto pt-8"><Rows list={fin} light /></div>
          </div>
          <img data-par src="/rm-present.webp" alt="" loading="lazy" className="pointer-events-none absolute bottom-0 right-[2%] hidden h-[88%] w-auto -scale-x-100 lg:block" />
        </Panel>

        <Panel cls="bg-card text-ink ring-1 ring-line">
          <div className="relative z-10 flex w-full flex-col lg:w-[56%]">
            <span className="mono text-ink-3">{inter.length} courses and batches</span>
            <h3 className="d mt-4 text-[clamp(64px,8vw,132px)]">CA Inter</h3>
            <p className="mt-4 max-w-[36ch] text-[18px] leading-relaxed text-ink-2">Advanced Accounting in Group 1, FM and SM in Group 2. Recorded or live.</p>
            <div className="mt-auto pt-8"><Rows list={inter} light={false} /></div>
          </div>
          <div data-par className="absolute bottom-[12%] right-[9%] hidden rotate-[6deg] lg:block"><Book3D c={COURSES.find((c) => c.slug === 'aa-compiler')!} w={250} jacket={{ bg: '#0C0C10', fg: '#FFFFFF', acc: '#E1FF3C' }} /></div>
        </Panel>

        <Panel cls="bg-hi text-ink">
          <div className="relative z-10 flex w-full flex-col lg:w-[56%]">
            <span className="mono text-ink/60">Start here</span>
            <h3 className="d mt-4 text-[clamp(64px,8vw,132px)]">Foundation</h3>
            <p className="mt-4 max-w-[36ch] text-[18px] leading-relaxed text-ink/75">Accounting from the very first journal entry, recorded or in a live batch.</p>
            <div className="mt-auto pt-8"><Rows list={fnd} light={false} /></div>
          </div>
          <div data-par className="absolute bottom-[12%] right-[10%] hidden -rotate-[5deg] lg:block"><Book3D c={COURSES.find((c) => c.exam === 'CA Foundation' && c.kind === 'book')!} w={250} /></div>
        </Panel>

        <Panel cls="bg-paper-2 text-ink lg:!w-[min(60vw,780px)]">
          <div className="relative z-10 flex w-full flex-col">
            <span className="mono text-ink-3">Free library</span>
            <h3 className="d mt-4 text-[clamp(56px,6.6vw,108px)]"><span className="text-brand">{pdfs.length}</span> free PDFs</h3>
            <p className="mt-5 max-w-[34ch] text-[18px] leading-relaxed text-ink-2">The text books and compilers the courses use. No sign-up.</p>
            <Link to="/free" className="btn ink mt-auto w-fit">Get free notes <ArrowRightIcon size={16} weight="bold" className="arr" /></Link>
          </div>
          <div data-par className="pointer-events-none absolute bottom-[-30px] right-[6%] hidden h-[300px] w-[330px] lg:block" aria-hidden="true">
            {['FR', 'AFM', 'AA'].map((t, i) => (
              <div key={t} className="absolute bottom-0 flex h-[260px] w-[190px] flex-col rounded-[10px] bg-card p-5 shadow-[0_24px_40px_-20px_rgba(12,12,16,.45)] ring-1 ring-line" style={{ left: i * 70, rotate: `${(i - 1) * 8}deg` }}>
                <FilePdfIcon size={26} weight="fill" className="text-brand" />
                <div className="d mt-auto text-[52px]">{t}</div>
              </div>
            ))}
          </div>
        </Panel>
      </div>
    </section>
  );
}
