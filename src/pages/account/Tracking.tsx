import { ArrowUpRightIcon, CalendarCheckIcon, CheckIcon, PackageIcon, ProhibitIcon, TruckIcon, WarningIcon } from '@phosphor-icons/react';
import { motion, useReducedMotion } from 'motion/react';
import { SHIP_LABEL, SHIP_PATH, type ShipEvent, type ShipStatus, type Shipment } from '../../lib/api';
import { EASE } from '../../lib/motion';
import { CopyText, Pill, day, stamp } from './shared';

/**
 * Parcel tracking as a vertical timeline.
 * The normal path (received, packed, dispatched, in transit, out for delivery, delivered) is always drawn.
 * Steps up to the current status are filled, with the time, place and note of each update;
 * the current step is highlighted. A failed attempt, return or cancellation is drawn as its own red step
 * after the last step reached. Returned and cancelled parcels stop there.
 */

const BAD: ShipStatus[] = ['delivery_failed', 'returned', 'cancelled'];

const HELP: Partial<Record<ShipStatus, string>> = {
  pending: 'We have your order and are getting it ready.',
  packed: 'Your parcel is packed and waiting for the courier.',
  dispatched: 'Handed to the courier.',
  in_transit: 'On its way to your city.',
  out_for_delivery: 'With the delivery person today. Keep your phone nearby.',
  delivered: 'Delivered. Enjoy your notes.',
  delivery_failed: 'The courier could not deliver. They usually try again on the next working day. If the address or phone needs fixing, WhatsApp us.',
  returned: 'The parcel came back to us. WhatsApp us and we will arrange a fresh dispatch.',
  cancelled: 'This shipment was cancelled. WhatsApp us if you did not expect this.',
};

type Step = { status: ShipStatus; state: 'done' | 'current' | 'upcoming' | 'bad'; events: ShipEvent[] };

export function buildSteps(s: Shipment, placedAt?: string | null): Step[] {
  const buckets = new Map<ShipStatus, ShipEvent[]>();
  let reached = -1;
  for (const e of s.events) {
    const i = SHIP_PATH.indexOf(e.status);
    if (i >= 0) reached = Math.max(reached, i);
    // An exception that is no longer current (e.g. a failed attempt before a successful one) stays visible under the step it followed.
    const key = i >= 0 ? e.status : SHIP_PATH[Math.max(reached, 0)];
    buckets.set(key, [...(buckets.get(key) ?? []), e]);
  }
  const bad = BAD.includes(s.status);
  const cur = bad ? Math.max(reached, 0) : SHIP_PATH.indexOf(s.status);

  // The "Order received" step always has a moment: the payment.
  if (!buckets.get('pending')?.length && placedAt) buckets.set('pending', [{ id: 'placed', status: 'pending', note: '', location: '', at: placedAt }]);

  const steps: Step[] = [];
  SHIP_PATH.forEach((st, i) => {
    let state: Step['state'] = i < cur ? 'done' : i === cur ? (bad || st === 'delivered' ? 'done' : 'current') : 'upcoming';
    if (bad && i === cur) state = 'done';
    const events = (buckets.get(st) ?? []).filter((e) => !(bad && i === cur && e.status === s.status && e === lastOf(s.events, s.status)));
    steps.push({ status: st, state, events });
    if (bad && i === cur) steps.push({ status: s.status, state: 'bad', events: [lastOf(s.events, s.status)].filter(Boolean) as ShipEvent[] });
  });
  if (bad && s.status !== 'delivery_failed') {
    // Returned or cancelled: the rest of the path will not happen.
    const at = steps.findIndex((x) => x.state === 'bad');
    return steps.slice(0, at + 1);
  }
  return steps;
}

function lastOf(events: ShipEvent[], status: ShipStatus) {
  for (let i = events.length - 1; i >= 0; i--) if (events[i].status === status) return events[i];
  return undefined;
}

export function Timeline({ s, placedAt }: { s: Shipment; placedAt?: string | null }) {
  const reduce = useReducedMotion();
  const steps = buildSteps(s, placedAt);
  return (
    <ol className="relative flex flex-col" aria-label="Parcel tracking">
      {steps.map((st, i) => {
        const last = i === steps.length - 1;
        const next = steps[i + 1];
        const lineOn = st.state === 'done' && next && next.state !== 'upcoming';
        const red = st.state === 'bad';
        return (
          <motion.li key={`${st.status}-${i}`} className="relative flex gap-4 pb-6 last:pb-0"
            initial={reduce ? false : { opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05, duration: 0.45, ease: EASE }}
            aria-current={st.state === 'current' || red ? 'step' : undefined}>
            {!last && <span aria-hidden="true" className={`absolute left-[15px] top-8 bottom-0 w-[2px] ${lineOn ? 'bg-brand' : 'bg-line-2'}`} />}
            <Dot st={st} />
            <div className={`min-w-0 flex-1 ${st.state === 'current' || red ? `-mt-1 rounded-[16px] px-4 py-3 ${red ? 'bg-[#FDECEA]' : 'bg-hi/60 ring-1 ring-ink/10'}` : 'pt-1'}`}>
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                <span className={`text-[16px] font-bold ${st.state === 'upcoming' ? 'text-ink-3' : red ? 'text-[#8A1C12]' : 'text-ink'}`}>{SHIP_LABEL[st.status]}</span>
                {st.state === 'current' && <span className="mono text-[10.5px] text-ink">Now</span>}
                <span className="sr-only">{st.state === 'done' ? ', completed' : st.state === 'upcoming' ? ', not yet' : ', current status'}</span>
              </div>
              {(st.state === 'current' || red) && HELP[st.status] && <p className={`mt-1 text-[14.5px] leading-relaxed ${red ? 'text-[#8A1C12]' : 'text-ink-2'}`}>{HELP[st.status]}</p>}
              {st.events.length > 0 && (
                <ul className="mt-1.5 flex flex-col gap-1.5">
                  {[...st.events].reverse().map((e) => (
                    <li key={e.id} className={`text-[14px] leading-snug ${BAD.includes(e.status) && !red ? 'text-[#8A1C12]' : red ? 'text-[#8A1C12]' : 'text-ink-2'}`}>
                      <span className="num font-semibold">{stamp(e.at)}</span>
                      {e.location && <span>, {e.location}</span>}
                      {BAD.includes(e.status) && !red && <span className="font-semibold">. {SHIP_LABEL[e.status]}</span>}
                      {e.note && <span className="block text-ink-2">{e.note}</span>}
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </motion.li>
        );
      })}
    </ol>
  );
}

function Dot({ st }: { st: Step }) {
  const base = 'relative z-[1] grid h-8 w-8 shrink-0 place-items-center rounded-full';
  if (st.state === 'bad') {
    const Icon = st.status === 'cancelled' ? ProhibitIcon : WarningIcon;
    return <span className={`${base} bg-[#B42318] text-white`}><Icon size={16} weight="bold" /></span>;
  }
  if (st.state === 'done') return <span className={`${base} bg-brand text-white`}><CheckIcon size={15} weight="bold" /></span>;
  if (st.state === 'current') return <span className={`${base} bg-ink text-hi`}><TruckIcon size={16} weight="fill" /></span>;
  return <span className={`${base} bg-card ring-2 ring-line-2`} />;
}

/** Courier, AWB with copy, link to the courier's page, expected date. */
export function ShipmentFacts({ s }: { s: Shipment }) {
  const has = s.courier || s.awb;
  const over = ['delivered', 'returned', 'cancelled'].includes(s.status);
  return (
    <div className="flex flex-col gap-4 rounded-[20px] bg-paper p-5">
      <div className="flex items-center gap-2 text-[15px] font-bold"><PackageIcon size={18} weight="bold" className="text-brand" /> Parcel details</div>
      {has ? (
        <dl className="m-0 grid gap-3 text-[15px]">
          {s.courier && <div><dt className="text-[13px] font-bold text-ink-3">Courier</dt><dd className="m-0 font-semibold">{s.courier}</dd></div>}
          {s.awb && (
            <div>
              <dt className="text-[13px] font-bold text-ink-3">Tracking number (AWB)</dt>
              <dd className="m-0 mt-0.5 flex flex-wrap items-center gap-2"><span className="num font-mono text-[15.5px] font-semibold tracking-[.02em] [overflow-wrap:anywhere]">{s.awb}</span><CopyText value={s.awb} label="tracking number" /></dd>
            </div>
          )}
        </dl>
      ) : (
        <p className="text-[14.5px] leading-relaxed text-ink-2">The courier name and tracking number appear here as soon as your parcel is dispatched. We email you too.</p>
      )}
      {s.expectedBy && !over && (
        <div className="flex items-center gap-2 text-[15px]"><CalendarCheckIcon size={18} weight="bold" className="shrink-0 text-brand" /><span>Expected by <b className="num">{day(s.expectedBy)}</b></span></div>
      )}
      {s.trackingUrl && /^https?:\/\//i.test(s.trackingUrl) && (
        <a href={s.trackingUrl} target="_blank" rel="noopener noreferrer" className="btn s ink w-full sm:w-auto">Track on courier site <ArrowUpRightIcon size={15} weight="bold" className="arr" /></a>
      )}
    </div>
  );
}

export function ShipPill({ status }: { status: ShipStatus }) {
  const tone = status === 'delivered' ? 'brand' : BAD.includes(status) ? 'red' : status === 'pending' ? 'muted' : 'hi';
  return <Pill tone={tone}><TruckIcon size={13} weight="bold" />{SHIP_LABEL[status]}</Pill>;
}
