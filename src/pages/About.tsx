import { ArrowRightIcon, BookOpenTextIcon, BuildingsIcon, ChalkboardTeacherIcon, GraduationCapIcon, MapPinIcon, MonitorPlayIcon } from '@phosphor-icons/react';
import { motion, useReducedMotion, useScroll, useTransform } from 'motion/react';
import { useRef } from 'react';
import { Link } from 'react-router';
import ScrubText from '../components/ScrubText';
import { RM_ATOM, SOCIAL } from '../data/catalog';
import { Arrow, ArrowUR, CountUp, EASE, Reveal, Words } from '../lib/motion';

const FACTS: [typeof BookOpenTextIcon, string, string][] = [
  [GraduationCapIcon, 'Teaches', 'CA Foundation, CA Inter and CA Final'],
  [BookOpenTextIcon, 'Known for', 'Financial Reporting and Advanced Financial Management'],
  [BuildingsIcon, 'Visiting faculty', 'ICAI study centres, Mumbai'],
  [ChalkboardTeacherIcon, 'Also', 'Guest lectures and workshops at colleges and corporate programmes'],
  [MapPinIcon, 'Classroom', 'Kandivali West, Mumbai, with every batch also live online'],
  [MonitorPlayIcon, 'Platform', 'RM Atom, for CFA® Level I and NISM preparation'],
];

const PATH = [
  { k: 'CA Foundation', d: 'Accounting from the first journal entry.' },
  { k: 'CA Inter', d: 'Advanced Accounting, and FM & SM.' },
  { k: 'CA Final', d: 'Financial Reporting and AFM.' },
  { k: 'Beyond', d: 'CFA® Level I and NISM on RM Atom.' },
];

export default function About() {
  const ref = useRef<HTMLElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end start'] });
  const big = useTransform(scrollYProgress, [0, 1], ['0%', reduce ? '0%' : '-30%']);
  const img = useTransform(scrollYProgress, [0, 1], ['0%', reduce ? '0%' : '12%']);

  return (
    <>
      <section ref={ref} className="relative -mt-[76px] overflow-hidden pt-[76px]">
        <motion.div style={{ x: big }} className="d pointer-events-none absolute left-0 top-[22%] select-none whitespace-nowrap text-[24vw] leading-none tracking-[-.05em] text-ink/[.04]" aria-hidden="true">Prof. Rahul Malkan</motion.div>
        <div className="wrap relative grid items-end gap-10 pt-12 lg:grid-cols-[1.2fr_1fr]">
          <div className="flex flex-col gap-7 pb-16 lg:pb-28">
            <h1 className="d text-[clamp(56px,8vw,128px)] leading-[.9]"><Words text="Prof. Rahul" /><br /><span className="text-brand"><Words text="Malkan." delay={0.15} /></span></h1>
            <motion.p className="max-w-[48ch] text-[20px] leading-relaxed text-ink-2" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.45, duration: 0.9, ease: EASE }}>
              “RM” to his students. A Mumbai faculty for CA, known for Financial Reporting and AFM, with over two decades in the classroom.
            </motion.p>
            <motion.div className="flex flex-wrap gap-3" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.6, duration: 0.9, ease: EASE }}>
              <Link className="btn" to="/courses">Explore courses <Arrow /></Link>
              <a className="btn ghost" href={SOCIAL.youtube} target="_blank" rel="noopener">Watch a lecture <ArrowUR /></a>
            </motion.div>
          </div>
          <motion.div style={{ y: img }} className="relative mx-auto w-full max-w-[470px]">
            <div className="absolute bottom-0 left-1/2 aspect-square w-[92%] -translate-x-1/2 translate-y-[24%] rounded-full bg-brand" aria-hidden="true" />
            <motion.img src="/rm-present.webp" alt="Prof. Rahul Malkan" className="relative mx-auto block w-full" initial={{ opacity: 0, y: 50 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1, duration: 1.1, ease: EASE }} />
          </motion.div>
        </div>
      </section>

      <section className="bg-paper-2">
        <div className="wrap grid grid-cols-3 gap-6 py-14 md:py-20">
          {[[<CountUp key="a" to={50000} suffix="+" />, 'students taught'], [<CountUp key="b" to={20} suffix="+" format={false} />, 'years teaching'], ['3', 'CA levels taught']].map(([v, l], i) => (
            <div key={i} className="@container">
              <div className="d num whitespace-nowrap text-[length:min(clamp(34px,5vw,76px),26cqw)] leading-none">{v}</div>
              <div className="mt-2 text-[14px] text-ink-3 md:text-[16px]">{l}</div>
            </div>
          ))}
        </div>
      </section>

      <section className="py-[clamp(80px,11vw,150px)]">
        <div className="wrap">
          <ScrubText
            className="d max-w-[1100px] text-[clamp(32px,4.4vw,68px)] leading-[1.06] tracking-[-.03em]"
            text="Fundamentals before shortcuts. Every concept is taught, then tested on the kind of question the examiner sets, then turned into marks. Students should leave a lecture able to solve, not just to follow."
            accent={['Fundamentals', 'solve']}
          />
        </div>
      </section>

      <section className="bg-paper-2 py-[clamp(72px,10vw,128px)]">
        <div className="wrap flex flex-col gap-12">
          <h2 className="d max-w-[16ch] text-[clamp(40px,5vw,72px)]"><Words inView text="Two decades in the classroom." /></h2>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {FACTS.map(([I, k, v], i) => (
              <Reveal key={k} delay={i * 0.05} className="flex h-full flex-col gap-5 rounded-[28px] bg-card p-7 ring-1 ring-line">
                <span className="grid h-12 w-12 place-items-center rounded-full bg-brand/10 text-brand"><I size={22} weight="bold" /></span>
                <div>
                  <div className="text-[14px] font-bold text-ink-3">{k}</div>
                  <div className="mt-1 text-[19px] font-bold leading-snug">{v}</div>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="py-[clamp(72px,10vw,128px)]">
        <div className="wrap flex flex-col gap-14">
          <h2 className="d text-[clamp(40px,5vw,72px)]"><Words inView text="Start at Foundation." /> <span className="text-brand"><Words inView text="Finish at Final." delay={0.15} /></span></h2>
          <div className="relative grid gap-10 md:grid-cols-4 md:gap-6">
            <motion.div className="absolute left-0 right-0 top-[27px] hidden h-[2px] origin-left bg-brand md:block" initial={{ scaleX: 0 }} whileInView={{ scaleX: 1 }} viewport={{ once: true }} transition={{ duration: 1.4, ease: EASE }} />
            {PATH.map((p, i) => (
              <Reveal key={p.k} delay={0.2 + i * 0.12} className="relative flex flex-col gap-4">
                <span className={`num grid h-14 w-14 place-items-center rounded-full font-bold ${i === 3 ? 'bg-brand text-white' : 'bg-paper-2 text-brand ring-2 ring-brand'}`}>{i + 1}</span>
                <div className="d text-[30px]">{p.k}</div>
                <p className="text-[16px] leading-relaxed text-ink-2">{p.d}</p>
                {i === 3
                  ? <a className="ul flex w-fit items-center gap-1 font-bold text-brand" href={RM_ATOM} target="_blank" rel="noopener">Visit RM Atom <ArrowUR size={14} className="" /></a>
                  : <Link className="ul flex w-fit items-center gap-1 font-bold text-brand" to={`/courses?exam=${encodeURIComponent(p.k)}`}>See courses <ArrowRightIcon size={14} weight="bold" /></Link>}
              </Reveal>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
