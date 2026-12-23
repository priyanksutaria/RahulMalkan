import { ArrowUpRightIcon, BooksIcon, CalendarBlankIcon, ChalkboardTeacherIcon, HourglassMediumIcon, LockKeyIcon, WhatsappLogoIcon } from '@phosphor-icons/react';
import { motion, useReducedMotion } from 'motion/react';
import { Link } from 'react-router';
import { CourseCover } from '../../components/Bits';
import { CONTACT, bySlug } from '../../data/catalog';
import type { Access, StudentOrder } from '../../lib/api';
import { Arrow, EASE } from '../../lib/motion';
import { ShipPill } from './Tracking';
import { Pill, day, isPast, linkIcon } from './shared';

export default function MyCourses({ orders, onTrack }: { orders: StudentOrder[]; onTrack: () => void }) {
  const reduce = useReducedMotion();
  const paid = orders.filter((o) => o.status === 'paid');
  if (!paid.length) return <EmptyCourses />;
  return (
    <ul className="flex flex-col gap-5">
      {paid.map((o, i) => (
        <motion.li key={o.id} initial={reduce ? false : { opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.06, duration: 0.6, ease: EASE }}>
          <CourseRow o={o} onTrack={onTrack} />
        </motion.li>
      ))}
    </ul>
  );
}

function CourseRow({ o, onTrack }: { o: StudentOrder; onTrack: () => void }) {
  const c = bySlug(o.slug);
  const book = (o.kind ?? c?.kind) === 'book' || (!o.access && o.ships);
  return (
    <article className="grid overflow-hidden rounded-[20px] bg-card ring-1 ring-line md:grid-cols-[minmax(220px,300px)_1fr]">
      <div className="p-4 pb-0 md:p-5 md:pr-0">
        <div className="overflow-hidden rounded-[14px]">
          {c ? <CourseCover c={c} poster /> : <div className="grid aspect-[16/10] place-items-center bg-paper-2 text-brand">{o.kind === 'live' ? <ChalkboardTeacherIcon size={40} weight="duotone" /> : <BooksIcon size={40} weight="duotone" />}</div>}
        </div>
      </div>
      <div className="flex min-w-0 flex-col gap-5 p-5 sm:p-6">
        <div className="flex flex-col gap-2">
          <h3 className="h text-[22px] leading-tight sm:text-[24px]">{o.title}</h3>
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 text-[14.5px] text-ink-2">
            <span className="font-semibold text-ink">{o.variantLabel}</span>
            <span className="text-ink-3">Order <span className="num">{o.number}</span></span>
            {o.paidAt && <span className="text-ink-3">Bought {day(o.paidAt)}</span>}
          </div>
        </div>

        {o.access && <AccessBlock a={o.access} />}
        {book && !o.access && <p className="text-[15px] leading-relaxed text-ink-2">This is a printed book. Follow the parcel below until it reaches you.</p>}

        {o.shipment && (
          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line pt-4">
            <div className="flex flex-wrap items-center gap-2 text-[14.5px]">
              <span className="font-semibold text-ink-2">{book ? 'Your book' : 'Printed notes'}</span>
              <ShipPill status={o.shipment.status} />
            </div>
            <button type="button" onClick={onTrack} className="inline-flex min-h-11 items-center gap-1.5 text-[14.5px] font-bold text-brand hover:underline hover:underline-offset-4">
              See tracking <Arrow size={15} className="" />
            </button>
          </div>
        )}
      </div>
    </article>
  );
}

function AccessBlock({ a }: { a: Access }) {
  if (a.status === 'pending') {
    return (
      <div className="flex items-start gap-3 rounded-[16px] bg-hi/55 px-4 py-3.5 ring-1 ring-ink/10">
        <HourglassMediumIcon size={22} weight="duotone" className="mt-px shrink-0 text-ink" />
        <div className="text-[15px] leading-relaxed">
          <div className="font-bold">Setting up your access</div>
          <p className="text-ink-2">We are setting up your access, usually within 2 working days. The links will appear here and in your email.</p>
        </div>
      </div>
    );
  }
  if (a.status === 'revoked') {
    return (
      <div className="flex items-start gap-3 rounded-[16px] bg-ink/[.05] px-4 py-3.5">
        <LockKeyIcon size={22} weight="duotone" className="mt-px shrink-0 text-ink-2" />
        <div className="flex flex-col gap-1 text-[15px] leading-relaxed">
          <div className="font-bold">Access ended</div>
          <p className="text-ink-2">{a.note || 'Access to this course has ended.'} Think this is a mistake? Message us.</p>
          <a className="inline-flex min-h-10 items-center gap-1.5 self-start font-bold text-brand hover:underline" href={CONTACT.whatsapp} target="_blank" rel="noopener"><WhatsappLogoIcon size={17} weight="fill" /> WhatsApp us</a>
        </div>
      </div>
    );
  }
  const ended = isPast(a.validUntil);
  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center gap-2">
        {ended ? <Pill tone="muted">Validity ended</Pill> : <Pill tone="brand">Access ready</Pill>}
        {a.validUntil && (
          <span className="inline-flex items-center gap-1.5 text-[14px] text-ink-2">
            <CalendarBlankIcon size={15} weight="bold" className="text-ink-3" />
            {ended ? <>Ended on <b className="num">{day(a.validUntil)}</b></> : <>Valid until <b className="num">{day(a.validUntil)}</b></>}
          </span>
        )}
      </div>
      {a.links.length > 0 ? (
        <div className="grid gap-2.5 sm:grid-cols-2">
          {a.links.map((l) => {
            const Icon = linkIcon(l);
            return (
              <a key={l.url + l.label} href={l.url} target="_blank" rel="noopener noreferrer"
                className="group flex min-h-[58px] items-center gap-3 rounded-[16px] bg-paper px-4 py-3 font-bold text-ink no-underline ring-1 ring-line-2 transition-colors hover:bg-ink hover:text-white hover:ring-ink">
                <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-brand text-white transition-colors group-hover:bg-hi group-hover:text-ink"><Icon size={18} weight="bold" /></span>
                <span className="min-w-0 flex-1 leading-tight">{l.label}</span>
                <ArrowUpRightIcon size={16} weight="bold" className="shrink-0 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" aria-hidden="true" />
                <span className="sr-only">(opens in a new tab)</span>
              </a>
            );
          })}
        </div>
      ) : (
        <p className="text-[15px] text-ink-2">Your access details were sent to your email.</p>
      )}
      {a.note && <p className="rounded-[14px] bg-paper px-4 py-3 text-[14.5px] leading-relaxed text-ink-2"><b className="text-ink">From the team: </b>{a.note}</p>}
      {ended && <p className="text-[14.5px] text-ink-2">Need more time? <a className="ul font-bold text-ink" href={CONTACT.whatsapp} target="_blank" rel="noopener">WhatsApp us</a> to ask about an extension.</p>}
    </div>
  );
}

function EmptyCourses() {
  return (
    <div className="grid gap-8 overflow-hidden rounded-[20px] bg-brand p-7 text-white sm:p-10 md:grid-cols-[1.3fr_1fr] md:items-end">
      <div className="flex flex-col gap-4">
        <h3 className="d text-[clamp(34px,4.4vw,56px)]">No courses yet.</h3>
        <p className="max-w-[44ch] text-[17px] leading-relaxed text-white/85">Courses you buy on this site show up here with their Drive links, PDF copies and validity. Bought one with a different email? Sign in with that email instead.</p>
      </div>
      <div className="flex flex-col gap-3 md:items-end">
        <Link className="btn hi" to="/courses">Browse courses <Arrow /></Link>
      </div>
    </div>
  );
}
