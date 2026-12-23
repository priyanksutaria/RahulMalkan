import { CalendarBlankIcon, ChalkboardTeacherIcon, CheckIcon, ClockIcon, HourglassMediumIcon, VideoCameraIcon } from '@phosphor-icons/react';
import { motion, useReducedMotion } from 'motion/react';
import { useEffect, useState } from 'react';
import { Link } from 'react-router';
import { PageHero } from '../components/Bits';
import CandleChart from '../components/CandleChart';
import Checkout from '../components/Checkout';
import { CONTACT, inr } from '../data/catalog';
import { type LiveBatch, getLiveBatches } from '../lib/api';
import { Arrow, EASE, Reveal } from '../lib/motion';
import { EnquiryForm } from './Contact';

const STATUS_LABEL: Record<LiveBatch['status'], string> = { enrolling: 'Enrolling', 'few-seats': 'Few seats left', full: 'Batch full' };

const day = (iso: string) => new Date(iso).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' });
const started = (iso: string) => new Date(iso).getTime() < Date.now() - 86_400_000;

/** Batches come from the admin panel. Seats are paid for here when a batch is open for online payment. */
export default function Live() {
  const [batches, setBatches] = useState<LiveBatch[] | null>(null);
  const [failed, setFailed] = useState(false);
  const [buying, setBuying] = useState<string | null>(null);
  const [topic, setTopic] = useState<string | null>(null);

  useEffect(() => {
    const ctrl = new AbortController();
    getLiveBatches(ctrl.signal).then(setBatches).catch(() => { if (!ctrl.signal.aborted) setFailed(true); });
    return () => ctrl.abort();
  }, []);

  const ask = (title: string) => {
    setTopic(title);
    document.getElementById('enquire')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };
  const open = batches?.filter((b) => b.status !== 'full').length ?? 0;
  const options = batches?.length ? [...batches.map((b) => b.title), 'Other'] : ['CA Inter live batch', 'CA Foundation live batch', 'CA Final', 'Other'];

  return (
    <>
      <PageHero
        title="Learn live,"
        accent="with the professor."
        side={
          <div className="relative hidden h-[320px] overflow-hidden rounded-[28px] bg-card ring-1 ring-line lg:block">
            <div className="absolute inset-0 p-5"><CandleChart tone="paper" count={22} every={900} /></div>
            {open > 0 && <div className="absolute left-5 top-5 flex items-center gap-2 rounded-full bg-card px-4 py-2 text-[14px] font-bold ring-1 ring-line"><span className="live" />Enrolling now</div>}
          </div>
        }
      >
        <p className="max-w-[50ch] text-[19px] leading-relaxed text-ink-2">Batches run in the Kandivali classroom and live online at the same time. Join from Mumbai or from anywhere.</p>
      </PageHero>

      <section className="pb-[clamp(64px,9vw,112px)]">
        <div className="wrap flex flex-col gap-5">
          {!batches && !failed ? (
            <div className="grid gap-5 lg:grid-cols-3" aria-busy="true" aria-label="Loading batches">
              {[0, 1, 2].map((i) => (
                <div key={i} className="flex h-[420px] flex-col gap-5 rounded-[28px] bg-card p-8 ring-1 ring-line">
                  <span className="h-5 w-28 animate-pulse rounded-[6px] bg-ink/[.08]" />
                  <span className="h-10 w-3/4 animate-pulse rounded-[8px] bg-ink/[.08]" />
                  <span className="h-4 w-1/2 animate-pulse rounded-[6px] bg-ink/[.08]" />
                  <span className="h-4 w-2/3 animate-pulse rounded-[6px] bg-ink/[.08]" />
                  <span className="mt-auto h-[52px] w-full animate-pulse rounded-full bg-ink/[.08]" />
                </div>
              ))}
            </div>
          ) : failed || !batches?.length ? (
            <div className="flex flex-col items-start gap-4 rounded-[28px] bg-card p-8 ring-1 ring-line md:p-10">
              <h2 className="d text-[clamp(32px,4vw,48px)]">{failed ? 'Batch details are not loading.' : 'No batch is open right now.'}</h2>
              <p className="max-w-[56ch] text-[17px] leading-relaxed text-ink-2">
                {failed ? 'Please refresh in a moment, or call us for the next start date.' : 'New start dates go up here first. Leave your name below and we will message you when the next batch opens.'}
                {' '}Call <a className="ul font-bold text-ink" href={CONTACT.tel}>{CONTACT.phone}</a>.
              </p>
            </div>
          ) : (
            <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
              {batches.map((b, i) => <BatchCard key={b.id} b={b} i={i} lead={i === 0} onBuy={() => setBuying(b.slug)} onAsk={() => ask(b.title)} />)}
            </div>
          )}
          {!!batches?.length && (
            <p className="text-[14px] text-ink-3">Fees exclude 18% GST. Questions about days, timings or seats? Call <a className="ul font-bold text-ink" href={CONTACT.tel}>{CONTACT.phone}</a> or use the form below.</p>
          )}
        </div>
      </section>

      <section id="enquire" className="scroll-mt-24 bg-paper-2 py-[clamp(72px,10vw,128px)]">
        <div className="wrap grid gap-12 lg:grid-cols-[1fr_1.2fr]">
          <Reveal className="flex flex-col gap-6">
            <h2 className="d text-[clamp(40px,5vw,72px)]">Don't miss a start date.</h2>
            <p className="max-w-[44ch] text-[18px] leading-relaxed text-ink-2">Tell us the batch you want. The form opens WhatsApp with your message ready, and we reply in office hours.</p>
            <Link to="/courses?kind=video" className="ul flex w-fit items-center gap-1 font-bold text-brand">Prefer to start today? See recorded courses <Arrow size={15} className="" /></Link>
          </Reveal>
          <Reveal delay={0.1}><EnquiryForm key={topic ?? 'default'} defaultTopic={topic ?? options[0]} options={options} /></Reveal>
        </div>
      </section>

      {buying && <Checkout slug={buying} variantIndex={0} open={!!buying} onClose={() => setBuying(null)} />}
    </>
  );
}

function BatchCard({ b, i, lead, onBuy, onAsk }: { b: LiveBatch; i: number; lead: boolean; onBuy: () => void; onAsk: () => void }) {
  const reduce = useReducedMotion();
  const full = b.status === 'full';
  const muted = lead ? 'text-white/75' : 'text-ink-2';
  const facts: [typeof ClockIcon, string][] = [
    [CalendarBlankIcon, `${started(b.startDate) ? 'Started' : 'Starts'} ${day(b.startDate)}`],
    ...(b.schedule ? [[ClockIcon, b.schedule] as [typeof ClockIcon, string]] : []),
    ...(b.duration ? [[HourglassMediumIcon, b.duration] as [typeof ClockIcon, string]] : []),
    [b.mode === 'online' ? VideoCameraIcon : ChalkboardTeacherIcon, b.mode === 'classroom' ? 'Classroom, Kandivali West' : b.mode === 'online' ? 'Live online' : 'Kandivali classroom and live online'],
  ];
  return (
    <motion.article id={b.slug} initial={reduce ? false : { opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.08, duration: 0.7, ease: EASE }}
      className={`flex scroll-mt-28 flex-col gap-6 rounded-[28px] p-7 md:p-8 ${lead ? 'bg-brand text-white' : 'bg-card ring-1 ring-line'}`}>
      <div className="flex items-center justify-between gap-3">
        <span className={`text-[15px] font-bold ${lead ? 'text-white/70' : 'text-ink-3'}`}>{b.exam}</span>
        <span className={`flex items-center gap-2 rounded-full px-3.5 py-1.5 text-[13.5px] font-bold ${full ? (lead ? 'bg-white/15' : 'bg-ink/[.07] text-ink-2') : 'bg-hi text-ink'}`}>
          {!full && <span className="live" />}{STATUS_LABEL[b.status]}
        </span>
      </div>
      <div className="flex flex-col gap-3">
        <h2 className="d text-[clamp(32px,3vw,40px)] leading-[1.02]">{b.title}</h2>
        {(b.subject || b.blurb) && <p className={`text-[16px] leading-relaxed ${muted}`}>{[b.subject, b.blurb].filter(Boolean).join('. ')}</p>}
      </div>
      <ul className={`flex flex-col gap-3 text-[16px] ${muted}`}>
        {facts.map(([Icon, text]) => <li key={text} className="flex items-start gap-3"><Icon size={20} weight="bold" className="mt-0.5 shrink-0" />{text}</li>)}
      </ul>
      {b.highlights.length > 0 && (
        <ul className={`flex flex-col gap-2 border-t pt-5 text-[15px] ${lead ? 'border-white/15 text-white/85' : 'border-line text-ink-2'}`}>
          {b.highlights.map((h) => <li key={h} className="flex items-start gap-2.5"><CheckIcon size={16} weight="bold" className={`mt-1 shrink-0 ${lead ? 'text-hi' : 'text-brand'}`} />{h}</li>)}
        </ul>
      )}
      <div className="mt-auto flex flex-col gap-4">
        {b.fee !== null && (
          <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
            <span className="num text-[30px] font-bold leading-none">{inr(b.fee)}</span>
            {b.mrp && b.mrp > b.fee && <s className={`num text-[16px] ${lead ? 'text-white/55' : 'text-ink-3'}`}>{inr(b.mrp)}</s>}
            <span className={`text-[14px] ${lead ? 'text-white/65' : 'text-ink-3'}`}>+ GST{b.total ? `, ${inr(b.total)} in all` : ''}</span>
          </div>
        )}
        {b.payOnline
          ? <button type="button" className={`btn w-full ${lead ? 'light' : ''}`} onClick={onBuy}>Reserve a seat <Arrow /></button>
          : <button type="button" className={`btn w-full ${lead ? 'light' : 'ghost'}`} onClick={onAsk}>{full ? 'Ask about the next batch' : 'Ask about this batch'} <Arrow /></button>}
      </div>
    </motion.article>
  );
}
