import { PlusIcon, WhatsappLogoIcon, YoutubeLogoIcon } from '@phosphor-icons/react';
import { AnimatePresence, motion, useMotionValue, useSpring } from 'motion/react';
import { useRef, useState } from 'react';
import { Link } from 'react-router';
import { Book3D, CourseCover, SectionHead, Ticker, tone } from '../components/Bits';
import ExamPan from '../components/ExamPan';
import Hero from '../components/Hero';
import MethodChart from '../components/MethodChart';
import ScrubText from '../components/ScrubText';
import ShortsRing from '../components/ShortsRing';
import { CONTACT, type Course, COURSES, SOCIAL, inr, priceLabel } from '../data/catalog';
import { Arrow, CountUp, EASE, FitText, Mark, Reveal, Words } from '../lib/motion';

export default function Home() {
  return (
    <>
      <Hero />
      <div className="relative z-30 -mt-6"><Ticker /></div>
      <Statement />
      <ExamPan />
      <MethodChart />
      <Lectures />
      <CourseIndex />
      <Result />
      <Shelf />
      <AboutBlock />
      <Faq />
    </>
  );
}

const SEC = 'py-[clamp(96px,12vw,176px)]';

function Statement() {
  const S = [
    { v: <CountUp to={50000} suffix="+" />, l: 'Students taught across India' },
    { v: <CountUp to={20} suffix="+" format={false} />, l: 'Years teaching finance' },
    { v: 'ICAI', l: 'Visiting faculty, Mumbai study centres' },
    { v: <CountUp to={17} format={false} />, l: 'Free text books and compilers' },
  ];
  return (
    <section className="wrap pb-[clamp(80px,10vw,140px)] pt-[clamp(110px,14vw,200px)]">
      <Reveal>
        <p className="h max-w-[23ch] text-[clamp(34px,5vw,80px)] leading-[1.02] tracking-[-.04em]">
          For over twenty years{' '}
          <span className="relative inline-block h-[.8em] w-[1.9em] translate-y-[.06em] overflow-hidden rounded-full bg-brand align-baseline" aria-hidden="true">
            <img src="/rm-arms.webp" alt="" className="absolute inset-0 h-full w-full object-cover object-[50%_9%]" />
          </span>{' '}
          Prof. Rahul Malkan has taught CA and CFA® students the way the paper is set: <Mark>concept first</Mark>, then the question, then <Mark>the marks</Mark>.
        </p>
      </Reveal>
      <div className="mt-[clamp(64px,8vw,112px)] grid grid-cols-2 gap-x-6 gap-y-12 lg:grid-cols-4">
        {S.map((s, i) => (
          <Reveal key={i} delay={i * 0.08} className="@container flex flex-col gap-4 border-t-2 border-ink pt-5">
            <span className="mono text-ink-3">{s.l}</span>
            <span className="d num whitespace-nowrap text-[length:min(clamp(56px,6.4vw,104px),26cqw)] leading-[.85]">{s.v}</span>
          </Reveal>
        ))}
      </div>
    </section>
  );
}

function Lectures() {
  return (
    <section className={`overflow-hidden ${SEC}`}>
      <div className="wrap">
        <SectionHead title="Watch him teach" accent="before you enrol.">
          <a className="btn ghost" href={SOCIAL.youtube} target="_blank" rel="noopener"><YoutubeLogoIcon size={20} weight="fill" />Open the channel</a>
        </SectionHead>
      </div>
      <div className="mt-14"><ShortsRing /></div>
    </section>
  );
}

function CourseIndex() {
  const list = ['cfa-level-1', 'ca-final-fr', 'ca-final-afm', 'ca-final-fr-afm', 'ca-inter-advanced-accounting', 'ca-foundation-accounting'].map((s) => COURSES.find((c) => c.slug === s)!);
  const [hover, setHover] = useState<Course | null>(null);
  const x = useMotionValue(0), y = useMotionValue(0);
  const sx = useSpring(x, { stiffness: 300, damping: 30 }), sy = useSpring(y, { stiffness: 300, damping: 30 });
  const host = useRef<HTMLDivElement>(null);

  return (
    <section className={`bg-card ${SEC}`}>
      <div className="wrap">
        <SectionHead title="Most picked courses.">
          <Link className="btn ink" to="/courses">Explore courses <Arrow /></Link>
        </SectionHead>
        <div
          ref={host} className="relative mt-16 border-b border-line"
          onPointerMove={(e) => { const r = host.current!.getBoundingClientRect(); x.set(e.clientX - r.left); y.set(e.clientY - r.top); }}
          onPointerLeave={() => setHover(null)}
        >
          {list.map((c, i) => (
            <Reveal key={c.slug} delay={i * 0.04}>
              <Link
                to={`/courses/${c.slug}`} onPointerEnter={(e) => e.pointerType === 'mouse' && setHover(c)}
                className="group relative grid grid-cols-[1fr_auto] items-center gap-6 overflow-hidden border-t border-line px-2 py-6 no-underline md:grid-cols-[200px_1fr_auto_auto] md:px-4 md:py-8"
              >
                <span className="absolute inset-0 origin-bottom scale-y-0 bg-brand transition-transform duration-500 [transition-timing-function:var(--ease-out-expo)] group-hover:scale-y-100" aria-hidden="true" />
                <span className="relative hidden items-center gap-3 md:flex">
                  <span className="h-3.5 w-3.5 rounded-[4px] ring-1 ring-ink/20" style={{ background: tone(c.exam).bg }} />
                  <span className="mono text-ink-3 transition-colors group-hover:text-white/70">{c.exam}</span>
                </span>
                <span className="relative">
                  <span className="d block text-[clamp(32px,4.2vw,64px)] leading-[.95] transition-colors duration-300 group-hover:text-white">{c.subject}</span>
                  <span className="num mt-2 block text-[15px] font-bold text-ink-3 md:hidden">{c.exam}, {priceLabel(c)}</span>
                </span>
                <span className="num relative hidden text-right text-[18px] font-bold transition-colors group-hover:text-white md:block">
                  {priceLabel(c)}
                  {c.off && <span className="mt-1 block"><span className="tag hi">{c.off}</span></span>}
                </span>
                <span className="relative grid h-14 w-14 place-items-center rounded-full bg-ink text-white transition-all duration-500 group-hover:-rotate-45 group-hover:bg-hi group-hover:text-ink"><Arrow size={20} className="" /></span>
              </Link>
            </Reveal>
          ))}
          <AnimatePresence>
            {hover && (
              <motion.div
                key="preview" className="pointer-events-none absolute left-0 top-0 z-20 hidden w-[320px] overflow-hidden rounded-[16px] shadow-[0_40px_70px_-30px_rgba(12,12,16,.6)] ring-4 ring-white lg:block"
                style={{ x: sx, y: sy, translateX: '-50%', translateY: '-112%' }}
                initial={{ opacity: 0, scale: 0.7, rotate: -8 }} animate={{ opacity: 1, scale: 1, rotate: -4 }} exit={{ opacity: 0, scale: 0.7 }} transition={{ duration: 0.4, ease: EASE }}
              >
                <CourseCover key={hover.slug} c={hover} poster />
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </section>
  );
}

function Result() {
  return (
    <section className={`overflow-hidden bg-brand text-white ${SEC}`}>
      <div className="wrap grid items-center gap-16 lg:grid-cols-[1.1fr_1fr]">
        <div className="flex flex-col gap-8">
          <h2 className="d text-[clamp(46px,5.2vw,88px)]"><span className="text-hi">64</span> in Advanced Accounting. <span className="text-white/55">From recorded lectures only.</span></h2>
          <p className="max-w-[42ch] text-[19px] leading-relaxed text-white/80">Abhijith Raj studied from Kerala with the recorded Advanced Accounting course, and wrote in after his result.</p>
        </div>
        <Reveal y={80}>
          <div className="relative mx-auto max-w-[540px] rotate-[3deg] rounded-[6px] bg-card p-7 text-ink shadow-[0_60px_80px_-40px_rgba(6,10,70,.8)] transition-transform duration-700 hover:rotate-0 md:p-9">
            <div className="flex justify-between gap-3 border-b-2 border-ink pb-3">
              <span className="mono font-bold text-ink">Statement of result</span><span className="mono text-ink-3">CA Intermediate</span>
            </div>
            {[['Student', 'Abhijith Raj, Kerala'], ['Exam', 'CA Inter, Group 2'], ['Subject', 'Advanced Accounting'], ['Studied with', 'Recorded lectures']].map(([k, v]) => (
              <div key={k} className="flex justify-between gap-3 border-b border-dashed border-ink/20 py-3"><span className="text-ink-3">{k}</span><b className="text-right">{v}</b></div>
            ))}
            <div className="flex items-end justify-between pt-4">
              <span className="pb-3 text-ink-3">Marks</span>
              <motion.span className="d num text-[136px] leading-[.78] text-ink"
                initial={{ scale: 2.2, opacity: 0, rotate: -12 }} whileInView={{ scale: 1, opacity: 1, rotate: 0 }} viewport={{ once: true, margin: '-20%' }}
                transition={{ type: 'spring', stiffness: 260, damping: 14, delay: 0.3 }}>64</motion.span>
            </div>
            <motion.div className="mono absolute bottom-[10%] left-[20%] rounded-md border-[3px] border-brand px-3 py-1.5 !text-[22px] !font-bold !tracking-[.18em] text-brand md:bottom-[22%] md:left-[38%]"
              initial={{ scale: 3, opacity: 0 }} whileInView={{ scale: 1, opacity: 0.9, rotate: -14 }} viewport={{ once: true, margin: '-20%' }}
              transition={{ type: 'spring', stiffness: 320, damping: 18, delay: 0.75 }} aria-hidden="true">Pass</motion.div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

function Shelf() {
  const books = COURSES.filter((c) => c.kind === 'book');
  return (
    <section className={`bg-paper-2 ${SEC}`}>
      <div className="wrap">
        <SectionHead title="The books." accent="Same as class.">
          <Link className="btn ghost" to="/courses?kind=book">All books <Arrow /></Link>
        </SectionHead>
        <div className="mt-20 grid grid-cols-2 gap-x-6 gap-y-16 md:grid-cols-3 lg:grid-cols-6">
          {books.map((b, i) => (
            <Reveal key={b.slug} delay={i * 0.06}>
              <Link to={`/courses/${b.slug}`} className="flex flex-col items-center gap-7 no-underline">
                <Book3D c={b} w={160} />
                <div className="text-center">
                  <div className="text-[16px] font-bold leading-tight">{b.title}</div>
                  <div className="num mt-1.5 text-[15px] font-bold text-brand">{inr(b.price![0])}</div>
                </div>
              </Link>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

function AboutBlock() {
  return (
    <section className={`wrap ${SEC} grid items-center gap-14 lg:grid-cols-[1.25fr_1fr]`}>
      <div className="flex flex-col gap-10">
        <ScrubText
          className="h text-[clamp(30px,3.6vw,56px)] leading-[1.08] tracking-[-.035em]"
          text="Hello, I'm Prof. Rahul Malkan. RM to my students. I teach Financial Reporting and Advanced Financial Management the way the paper is set, so you leave a lecture able to solve, not just to follow."
          accent={['RM', 'solve,']}
        />
        <div className="flex flex-wrap gap-2">
          {['Visiting faculty, ICAI study centres', 'Guest lectures at colleges', 'CA Foundation to Final'].map((t) => <span key={t} className="tag !px-3.5 !py-2">{t}</span>)}
        </div>
        <Link className="btn w-fit" to="/about">Read his story <Arrow /></Link>
      </div>
      <Reveal className="relative mx-auto aspect-[4/5] w-full max-w-[520px] overflow-hidden rounded-[20px] bg-brand">
        <FitText className="d absolute inset-x-4 top-6 leading-[.8] tracking-[-.06em] text-hi">RM</FitText>
        <img src="/rm-present.webp" alt="Prof. Rahul Malkan" loading="lazy" className="absolute bottom-0 right-0 h-[88%] w-auto" />
      </Reveal>
    </section>
  );
}

const FAQ: [string, string][] = [
  ['Do you teach CFA®?', 'Yes. The CFA® Level I course comes in Pro (₹4,999) and Elite with a mentor (₹7,499), and there is a practice pack of MCQs and mocks (₹4,499), all plus GST. They run on RM Atom, our study platform, and start with a 7-day free trial. FRM® is coming soon.'],
  ['Can I check the teaching before I pay?', 'Yes. The FR, AFM, Advanced Accounting, FM and Foundation text books and compilers are free in the library, and lectures are on the YouTube channel.'],
  ['How do I get recorded lectures?', 'On Google Drive, with notes as PDF copies or printed copies sent by courier. You pick the mode when you enrol, and the price changes with it. Your links and parcel tracking stay under My courses on this site.'],
  ['How long can I watch?', 'The CA Final FR course gives 1 year of access and 2 views per lecture. Advanced Accounting and FM & SM also come in 4-month versions. Each course page shows its validity.'],
  ['How do live batches work?', 'Classes run face to face at the Kandivali classroom and live online at the same time, so you can join from anywhere in India.'],
  ['Where do I ask doubts?', 'In the Telegram groups for CA Final and CA Inter, and in class if you are in a live batch.'],
  ['When can I call?', 'Monday to Friday, 10am to 6pm, on +91 83690 95160. WhatsApp works any time and we reply in office hours.'],
];

function Faq() {
  const [open, setOpen] = useState(0);
  return (
    <section className={`border-t border-line ${SEC}`}>
      <div className="wrap grid gap-14 lg:grid-cols-[1fr_1.4fr]">
        <div className="flex flex-col gap-7 lg:sticky lg:top-32 lg:self-start">
          <h2 className="d text-[clamp(52px,6.4vw,104px)]"><Words inView text="Before you" /> <span className="text-brand"><Words inView text="enrol." delay={0.1} /></span></h2>
          <p className="max-w-[34ch] text-[19px] leading-relaxed text-ink-2">Not sure which course fits your attempt? Message us and we will help you pick.</p>
          <a className="btn ink w-fit" href={CONTACT.whatsapp} target="_blank" rel="noopener"><WhatsappLogoIcon size={20} weight="fill" />WhatsApp us</a>
        </div>
        <div className="border-b border-ink">
          {FAQ.map(([q, a], i) => {
            const on = open === i;
            return (
              <div key={q} className="border-t border-ink">
                <button aria-expanded={on} onClick={() => setOpen(on ? -1 : i)} className="group flex min-h-[88px] w-full items-center justify-between gap-6 py-5 text-left">
                  <span className="h text-[clamp(21px,2vw,28px)] transition-colors group-hover:text-brand">{q}</span>
                  <span className={`grid h-11 w-11 shrink-0 place-items-center rounded-full transition-all duration-500 ${on ? 'rotate-45 bg-brand text-white' : 'bg-ink/6 group-hover:bg-ink group-hover:text-white'}`} aria-hidden="true"><PlusIcon size={18} weight="bold" /></span>
                </button>
                <AnimatePresence initial={false}>
                  {on && (
                    <motion.div className="overflow-hidden" initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.5, ease: EASE }}>
                      <p className="max-w-[60ch] pb-8 text-[18px] leading-relaxed text-ink-2">{a}</p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
