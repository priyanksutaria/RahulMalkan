import { ChalkboardTeacherIcon, VideoCameraIcon } from '@phosphor-icons/react';
import { motion } from 'motion/react';
import { Link } from 'react-router';
import { PageHero } from '../components/Bits';
import CandleChart from '../components/CandleChart';
import { CONTACT, COURSES, inr } from '../data/catalog';
import { Arrow, EASE, Reveal } from '../lib/motion';
import { EnquiryForm } from './Contact';

export default function Live() {
  const live = COURSES.filter((c) => c.kind === 'live');
  return (
    <>
      <PageHero
        title="Learn live,"
        accent="with the professor."
        side={
          <div className="relative hidden h-[320px] overflow-hidden rounded-[28px] bg-card ring-1 ring-line lg:block">
            <div className="absolute inset-0 p-5"><CandleChart tone="paper" count={22} every={900} /></div>
            <div className="bg-card ring-1 ring-line absolute left-5 top-5 flex items-center gap-2 rounded-full px-4 py-2 text-[14px] font-bold ring-1 ring-line"><span className="live" />Enrolling now</div>
          </div>
        }
      >
        <p className="max-w-[50ch] text-[19px] leading-relaxed text-ink-2">Every batch runs in the Kandivali classroom and live online at the same time. Join from Mumbai or from anywhere.</p>
      </PageHero>

      <section className="pb-[clamp(64px,9vw,112px)]">
        <div className="wrap flex flex-col gap-5">
          <div className="grid gap-5 lg:grid-cols-3">
            {live.map((b, i) => (
              <motion.article key={b.slug} initial={{ opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.08, duration: 0.7, ease: EASE }}
                className={`flex flex-col gap-6 rounded-[28px] p-7 md:p-8 ${i === 0 ? 'bg-brand text-white' : 'bg-card ring-1 ring-line'}`}>
                <div className="flex items-center justify-between gap-3">
                  <span className={`text-[15px] font-bold ${i === 0 ? 'text-white/70' : 'text-ink-3'}`}>{b.exam}</span>
                  <span className={`num rounded-full px-4 py-2 text-[15px] font-bold ${i === 0 ? 'bg-brand text-white' : 'bg-ink/[.06]'}`}>{inr(b.price![0])}</span>
                </div>
                <Link to={`/courses/${b.slug}`} className="d text-[38px] leading-[1] no-underline">{b.title}</Link>
                <ul className={`flex flex-col gap-3 text-[16px] ${i === 0 ? 'text-white/80' : 'text-ink-2'}`}>
                  <li className="flex items-center gap-3"><ChalkboardTeacherIcon size={20} weight="bold" />Classroom, Kandivali West</li>
                  <li className="flex items-center gap-3"><VideoCameraIcon size={20} weight="bold" />Live online at the same time</li>
                </ul>
                <Link className={`btn mt-auto w-full ${i === 0 ? 'light' : ''}`} to={`/courses/${b.slug}`}>Reserve a seat <Arrow /></Link>
              </motion.article>
            ))}
          </div>
          <p className="text-[14px] text-ink-3">Fees exclude 18% GST and are paid online on the batch page. For the next start date, days and timings, call <a className="ul font-bold text-ink" href={CONTACT.tel}>{CONTACT.phone}</a> or use the form below.</p>
        </div>
      </section>

      <section className="bg-paper-2 py-[clamp(72px,10vw,128px)]">
        <div className="wrap grid gap-12 lg:grid-cols-[1fr_1.2fr]">
          <Reveal className="flex flex-col gap-6">
            <h2 className="d text-[clamp(40px,5vw,72px)]">Don't miss a start date.</h2>
            <p className="max-w-[44ch] text-[18px] leading-relaxed text-ink-2">Tell us the batch you want. The form opens WhatsApp with your message ready, and we reply in office hours.</p>
            <Link to="/courses?kind=video" className="ul flex w-fit items-center gap-1 font-bold text-brand">Prefer to start today? See recorded courses <Arrow size={15} className="" /></Link>
          </Reveal>
          <Reveal delay={0.1}><EnquiryForm defaultTopic="CA Inter live batch" options={['CA Inter live batch', 'CA Foundation live batch', 'CA Final', 'Other']} /></Reveal>
        </div>
      </section>
    </>
  );
}
