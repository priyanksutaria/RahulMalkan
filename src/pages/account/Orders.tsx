import { CheckCircleIcon, HourglassMediumIcon, LockKeyIcon, MonitorPlayIcon, ReceiptIcon, TruckIcon, WarningCircleIcon } from '@phosphor-icons/react';
import { motion, useReducedMotion } from 'motion/react';
import { Link } from 'react-router';
import { rupees, type StudentOrder } from '../../lib/api';
import { Arrow, EASE } from '../../lib/motion';
import { ShipPill, ShipmentFacts, Timeline } from './Tracking';
import { Pill, day, isPast } from './shared';

export default function OrdersTab({ orders, onCourses }: { orders: StudentOrder[]; onCourses: () => void }) {
  const reduce = useReducedMotion();
  if (!orders.length) {
    return (
      <div className="flex flex-col items-start gap-4 rounded-[20px] bg-card p-7 ring-1 ring-line sm:p-10">
        <ReceiptIcon size={34} weight="duotone" className="text-brand" />
        <h3 className="h text-[28px]">No orders yet</h3>
        <p className="max-w-[48ch] text-[16px] leading-relaxed text-ink-2">When you buy a course, book or printed notes, the order and its delivery status show up here.</p>
        <Link className="btn s" to="/courses">Browse courses <Arrow size={16} /></Link>
      </div>
    );
  }
  return (
    <ul className="flex flex-col gap-5">
      {orders.map((o, i) => (
        <motion.li key={o.id} initial={reduce ? false : { opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05, duration: 0.6, ease: EASE }}>
          <OrderCard o={o} onCourses={onCourses} />
        </motion.li>
      ))}
    </ul>
  );
}

function OrderCard({ o, onCourses }: { o: StudentOrder; onCourses: () => void }) {
  const paid = o.status === 'paid';
  return (
    <article className="overflow-hidden rounded-[20px] bg-card ring-1 ring-line" aria-labelledby={`ord-${o.id}`}>
      <header className="flex items-start justify-between gap-4 border-b border-line px-5 py-4 sm:gap-6 sm:px-6">
        <div className="flex min-w-0 flex-col gap-1">
          <div className="flex flex-wrap items-center gap-2">
            <span id={`ord-${o.id}`} className="num text-[17px] font-bold tracking-[.01em]">{o.number}</span>
            {paid ? <Pill tone="muted"><CheckCircleIcon size={13} weight="fill" className="text-brand" />Paid</Pill>
              : o.status === 'failed' ? <Pill tone="red"><WarningCircleIcon size={13} weight="fill" />Payment failed</Pill>
              : <Pill tone="muted">Payment not completed</Pill>}
          </div>
          <div className="text-[14px] text-ink-3">{day(o.paidAt || o.createdAt)}</div>
        </div>
        <div className="shrink-0 text-right">
          <div className="d num text-[22px] tracking-[-.02em] sm:text-[26px]">{rupees(o.total)}</div>
          <div className="text-[12.5px] text-ink-3">incl. GST</div>
        </div>
      </header>

      <div className="flex flex-col gap-5 px-5 py-5 sm:px-6">
        <div className="flex items-start gap-3">
          <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-brand/10 text-brand">{o.ships ? <TruckIcon size={19} weight="bold" /> : <MonitorPlayIcon size={19} weight="bold" />}</span>
          <div className="min-w-0">
            <div className="text-[16.5px] font-bold leading-snug">{o.title}</div>
            <div className="text-[14.5px] text-ink-2">{o.variantLabel}</div>
          </div>
        </div>

        {!paid && (
          <p className="rounded-[14px] bg-paper px-4 py-3 text-[14.5px] leading-relaxed text-ink-2">
            This payment did not go through, so nothing was charged for it. If money did leave your account, your bank reverses it within 5 to 7 working days. You can pay again from the course page.
          </p>
        )}

        {paid && o.access && (
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-[14px] bg-paper px-4 py-3">
            <span className="flex items-center gap-2 text-[14.5px]">
              {o.access.status === 'pending' ? <><HourglassMediumIcon size={18} weight="duotone" /> <span><b>Course access:</b> being set up, usually within 2 working days</span></>
                : o.access.status === 'revoked' ? <><LockKeyIcon size={18} weight="duotone" /> <span><b>Course access:</b> ended</span></>
                : <>{isPast(o.access.validUntil) ? <LockKeyIcon size={18} weight="duotone" /> : <CheckCircleIcon size={18} weight="fill" className="text-brand" />} <span><b>Course access:</b> {isPast(o.access.validUntil) ? `ended ${day(o.access.validUntil)}` : o.access.validUntil ? `ready, valid until ${day(o.access.validUntil)}` : 'ready'}</span></>}
            </span>
            {o.access.status === 'shared' && <button type="button" onClick={onCourses} className="inline-flex min-h-10 items-center gap-1 text-[14px] font-bold text-brand hover:underline">Open links <Arrow size={14} className="" /></button>}
          </div>
        )}

        {paid && o.shipment && (
          <section aria-label={`Delivery of order ${o.number}`} className="flex flex-col gap-4">
            <div className="flex flex-wrap items-center gap-2">
              <h4 className="h text-[20px]">Delivery</h4>
              <ShipPill status={o.shipment.status} />
            </div>
            <div className="grid gap-6 lg:grid-cols-[1.4fr_1fr] lg:items-start">
              <Timeline s={o.shipment} placedAt={o.paidAt} />
              <ShipmentFacts s={o.shipment} />
            </div>
          </section>
        )}
      </div>
    </article>
  );
}
