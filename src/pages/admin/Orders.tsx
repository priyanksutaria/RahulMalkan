import { ArrowClockwiseIcon, CaretDownIcon, CaretLeftIcon, CaretRightIcon, EnvelopeSimpleIcon, GoogleDriveLogoIcon, MagnifyingGlassIcon, MapPinIcon, MonitorPlayIcon, PhoneIcon, TruckIcon, UserCheckIcon } from '@phosphor-icons/react';
import { AnimatePresence, motion } from 'motion/react';
import { useCallback, useEffect, useRef, useState } from 'react';
import { bySlug } from '../../data/catalog';
import {
  type AdminOrder, ORDER_STATUS, type OrdersPage, type ProductAccess, SHIP_LABEL, SHIP_STATUS, type Stats,
  adminOrders, adminPatchOrder, adminProductAccess, adminStats, rupees,
} from '../../lib/api';
import { EASE } from '../../lib/motion';
import { ACCESS_CLS, AccessPanel, SHIP_CLS, ShipmentPanel } from './Fulfil';
import { CopyBtn, Empty, ErrorBox, INPUT, LABEL, SELECT, SaveState, Sk, Spin, useFail, when } from './ui';

const S_LABEL: Record<string, string> = { created: 'Not paid', paid: 'Paid', failed: 'Failed' };
const S_CLS: Record<string, string> = { paid: 'bg-brand text-white', created: 'bg-ink/[.07] text-ink-2', failed: 'bg-[#FDECEA] text-[#8A1C12]' };
const A_LABEL = { pending: 'Access to set up', shared: 'Access shared', revoked: 'Access revoked' } as const;
/** Fulfilment labels of orders stored before accounts, shown read-only. */
const OLD_F: Record<string, string> = { pending: 'Pending', 'access-given': 'Access given', shipped: 'Shipped', delivered: 'Delivered', refunded: 'Refunded', cancelled: 'Cancelled' };

export default function Orders() {
  const fail = useFail();
  const [status, setStatus] = useState('paid');
  const [access, setAccess] = useState('');
  const [ship, setShip] = useState('');
  const [q, setQ] = useState('');
  const [query, setQuery] = useState('');
  const [page, setPage] = useState(1);
  const [data, setData] = useState<OrdersPage | null>(null);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState<string | null>(null);
  const [stats, setStats] = useState<Stats | null>(null);
  const [statsErr, setStatsErr] = useState(false);
  const [tpls, setTpls] = useState<Map<string, ProductAccess>>(new Map());
  const seq = useRef(0);

  useEffect(() => { const t = setTimeout(() => { setQuery(q.trim()); setPage(1); }, 350); return () => clearTimeout(t); }, [q]);

  const loadStats = useCallback(() => {
    setStatsErr(false);
    adminStats().then(setStats).catch((e) => { fail(e); setStatsErr(true); });
  }, []); // eslint-disable-line
  useEffect(loadStats, [loadStats]);

  // Product templates prefill the access panel. Not fatal if they fail.
  useEffect(() => { adminProductAccess().then((items) => setTpls(new Map(items.map((i) => [i.slug, i])))).catch(() => undefined); }, []);

  const load = useCallback(() => {
    const id = ++seq.current;
    setLoading(true); setErr(null);
    adminOrders({ status, access, ship, q: query, page })
      .then((r) => { if (id === seq.current) setData(r); })
      .catch((e) => { if (id === seq.current) setErr(fail(e)); })
      .finally(() => { if (id === seq.current) setLoading(false); });
  }, [status, access, ship, query, page]); // eslint-disable-line
  useEffect(load, [load]);

  const refresh = () => { load(); loadStats(); };
  const pages = data?.pages ?? 1;
  const quick = (a: string, s: string) => { setStatus('paid'); setAccess(a); setShip(s); setPage(1); };
  const filtered = !!(query || access || ship || status !== 'paid');

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <h2 className="h text-[28px]">Orders</h2>
        <button type="button" onClick={refresh} className="btn disabled:cursor-not-allowed disabled:opacity-45 s ghost !min-h-10 !px-4 !text-[14px]" disabled={loading}>
          {loading ? <Spin size={15} /> : <ArrowClockwiseIcon size={15} weight="bold" />} Refresh
        </button>
      </div>

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatTile label="Paid orders" value={stats ? stats.paidCount.toLocaleString('en-IN') : null} err={statsErr} />
        <StatTile label="Paid total, incl. GST" value={stats ? rupees(stats.paidTotal) : null} err={statsErr} />
        <StatTile label="Access to set up" value={stats ? String(stats.accessPending ?? 0) : null} err={statsErr} hot={!!stats?.accessPending}
          onClick={() => quick('pending', '')} active={access === 'pending' && !ship} />
        <StatTile label="Parcels not delivered" value={stats ? String(stats.shipOpen ?? 0) : null} err={statsErr} hot={!!stats?.shipOpen}
          onClick={() => quick('', 'open')} active={ship === 'open' && !access} />
      </div>

      <div className="grid gap-3 rounded-[20px] bg-card p-4 ring-1 ring-line md:grid-cols-2 lg:grid-cols-[1fr_150px_190px_210px]">
        <div className="flex flex-col gap-1 md:col-span-2 lg:col-span-1">
          <label htmlFor="o-q" className={LABEL}>Search</label>
          <div className="relative">
            <MagnifyingGlassIcon size={16} weight="bold" className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-ink-3" aria-hidden="true" />
            <input id="o-q" type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Order number, name, email, phone or course" className={`${INPUT} pl-9`} />
          </div>
        </div>
        <div className="flex flex-col gap-1">
          <label htmlFor="o-s" className={LABEL}>Payment</label>
          <select id="o-s" className={SELECT} value={status} onChange={(e) => { setStatus(e.target.value); setPage(1); }}>
            <option value="">All payments</option>
            {ORDER_STATUS.map((s) => <option key={s} value={s}>{S_LABEL[s]}</option>)}
          </select>
        </div>
        <div className="flex flex-col gap-1">
          <label htmlFor="o-a" className={LABEL}>Course access</label>
          <select id="o-a" className={SELECT} value={access} onChange={(e) => { setAccess(e.target.value); setPage(1); }}>
            <option value="">Any access</option>
            <option value="pending">Waiting for access</option>
            <option value="shared">Access shared</option>
          </select>
        </div>
        <div className="flex flex-col gap-1">
          <label htmlFor="o-sh" className={LABEL}>Shipment</label>
          <select id="o-sh" className={SELECT} value={ship} onChange={(e) => { setShip(e.target.value); setPage(1); }}>
            <option value="">Any shipment</option>
            <option value="open">Not delivered yet</option>
            {SHIP_STATUS.map((s) => <option key={s} value={s}>{SHIP_LABEL[s]}</option>)}
          </select>
        </div>
      </div>

      {err ? <ErrorBox text={err} retry={load} />
        : !data ? (
          <div className="flex flex-col gap-2">{[0, 1, 2].map((i) => <div key={i} className="flex flex-col gap-3 rounded-[20px] bg-card p-5 ring-1 ring-line"><div className="flex gap-3"><Sk className="h-5 w-32" /><Sk className="h-5 w-16" /><Sk className="ml-auto h-5 w-20" /></div><Sk className="h-4 w-2/3" /><Sk className="h-4 w-1/2" /></div>)}</div>
        ) : !data.orders.length ? (
          <Empty title="No orders here">{filtered ? 'Nothing matches these filters. Clear the search or pick another filter.' : 'Paid orders from the course pages show up here.'}</Empty>
        ) : (
          <>
            <div className="flex items-center justify-between gap-3 px-1 text-[13.5px] text-ink-3">
              <span><span className="num font-bold text-ink">{data.total.toLocaleString('en-IN')}</span> {data.total === 1 ? 'order' : 'orders'}{pages > 1 && <>, page <span className="num">{data.page}</span> of <span className="num">{pages}</span></>}</span>
              {loading && <span className="flex items-center gap-1.5"><Spin size={13} /> Updating</span>}
            </div>
            <ul className={`flex flex-col gap-2.5 transition-opacity ${loading ? 'opacity-60' : ''}`}>
              {data.orders.map((o) => (
                <OrderRow key={o.id} o={o} tpl={tpls.get(o.slug ?? '')}
                  onSaved={(n) => { setData((d) => d && { ...d, orders: d.orders.map((x) => (x.id === n.id ? { ...x, ...n } : x)) }); loadStats(); }} />
              ))}
            </ul>
            {pages > 1 && (
              <nav aria-label="Pages" className="flex items-center justify-center gap-2">
                <button type="button" className="btn disabled:cursor-not-allowed disabled:opacity-45 s ghost !min-h-10 !px-4 !text-[14px]" disabled={page <= 1 || loading} onClick={() => setPage((p) => p - 1)}><CaretLeftIcon size={14} weight="bold" /> Newer</button>
                <span className="num px-2 text-[14px] font-semibold">{data.page} / {pages}</span>
                <button type="button" className="btn disabled:cursor-not-allowed disabled:opacity-45 s ghost !min-h-10 !px-4 !text-[14px]" disabled={page >= pages || loading} onClick={() => setPage((p) => p + 1)}>Older <CaretRightIcon size={14} weight="bold" /></button>
              </nav>
            )}
          </>
        )}
    </div>
  );
}

function StatTile({ label, value, err, hot, onClick, active }: { label: string; value: string | null; err?: boolean; hot?: boolean; onClick?: () => void; active?: boolean }) {
  const body = (
    <>
      <span className={`text-[13px] font-bold ${hot ? 'text-ink/75' : 'text-ink-3'}`}>{label}</span>
      <span className="d num block text-[23px] tracking-[-.02em] [overflow-wrap:anywhere] sm:text-[34px]">{value ?? (err ? <span className="text-[15px] font-semibold text-ink-3">Could not load</span> : <Sk className="mt-1 h-8 w-24" />)}</span>
      {onClick && <span className={`text-[12.5px] font-bold ${hot ? 'text-ink' : 'text-brand'}`}>{active ? 'Showing these' : 'Show these'}</span>}
    </>
  );
  const cls = `flex min-w-0 flex-col items-start gap-1.5 rounded-[20px] p-4 text-left sm:p-5 ${hot ? 'bg-hi' : 'bg-card ring-1 ring-line'} ${active ? 'ring-2 !ring-ink' : ''}`;
  return onClick
    ? <button type="button" onClick={onClick} aria-pressed={active} className={`${cls} w-full transition-transform active:scale-[.98]`}>{body}</button>
    : <div className={cls}>{body}</div>;
}

function OrderRow({ o, tpl, onSaved }: { o: AdminOrder; tpl?: ProductAccess; onSaved: (o: AdminOrder) => void }) {
  const fail = useFail();
  const [open, setOpen] = useState(false);
  const [note, setNote] = useState(o.adminNote ?? '');
  const [state, setState] = useState<'idle' | 'saving' | 'saved' | 'error'>('idle');
  const [err, setErr] = useState<string | null>(null);
  const dirty = note !== (o.adminNote ?? '');
  const a = o.address;
  const book = (o.kind ?? bySlug(o.slug)?.kind) === 'book';
  const showAccess = !!o.access || (!book && o.status === 'paid');
  const showShip = !!o.ships && o.status === 'paid';
  const accessStatus = o.access?.status ?? (showAccess ? 'pending' : null);
  const legacy = (o.fulfilment && o.fulfilment !== 'pending') || o.tracking;

  async function saveNote() {
    setState('saving'); setErr(null);
    try {
      await adminPatchOrder(o.id, { adminNote: note.trim() });
      onSaved({ ...o, adminNote: note.trim() });
      setState('saved'); setTimeout(() => setState('idle'), 1800);
    } catch (e) { setState('error'); setErr(fail(e)); }
  }

  return (
    <li className="overflow-hidden rounded-[20px] bg-card ring-1 ring-line">
      <div className="grid gap-5 p-5 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)]">
        <div className="flex min-w-0 flex-col gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <span className="num text-[17px] font-bold tracking-[.01em]">{o.number}</span>
            <span className={`rounded-full px-2.5 py-1 text-[12px] font-bold ${S_CLS[o.status] ?? S_CLS.created}`}>{S_LABEL[o.status] ?? o.status}</span>
            {o.status === 'paid' && accessStatus && <span className={`rounded-full px-2.5 py-1 text-[12px] font-bold ${ACCESS_CLS[accessStatus]}`}>{A_LABEL[accessStatus]}</span>}
            {showShip && <span className={`rounded-full px-2.5 py-1 text-[12px] font-bold ${SHIP_CLS[o.shipment?.status ?? 'pending']}`}>{SHIP_LABEL[o.shipment?.status ?? 'pending']}</span>}
            <span className="d num ml-auto text-[24px] tracking-[-.02em]">{rupees(o.total)}</span>
          </div>
          <div className="text-[13px] text-ink-3">{when(o.paidAt || o.createdAt)}{o.paidAt && ', paid'}{o.razorpayPaymentId && <>, <span className="font-mono">{o.razorpayPaymentId}</span></>}</div>

          <div>
            <div className="text-[15.5px] font-bold leading-snug">{o.title}</div>
            <div className="mt-0.5 flex items-center gap-1.5 text-[14px] text-ink-2">
              {o.ships ? <TruckIcon size={15} weight="bold" className="text-brand" /> : <MonitorPlayIcon size={15} weight="bold" className="text-brand" />}
              {o.variant}{o.ships ? ', ships' : ', digital'}
            </div>
          </div>

          <div className="flex flex-col gap-1 rounded-[14px] bg-paper px-3.5 py-3">
            <div className="flex items-center gap-2 text-[15px] font-bold">{o.customer?.name}{o.user && <span title="Has a site account" className="inline-flex items-center gap-1 text-[12px] font-semibold text-brand"><UserCheckIcon size={14} weight="bold" /> account</span>}</div>
            {o.customer?.phone && (
              <div className="flex items-center gap-1.5 text-[14px]">
                <PhoneIcon size={14} weight="bold" className="shrink-0 text-ink-3" />
                <a className="ul num" href={`tel:+91${o.customer.phone}`}>+91 {o.customer.phone}</a>
                <CopyBtn value={o.customer.phone} label="phone" />
              </div>
            )}
            {o.customer?.email && (
              <div className="flex min-w-0 items-center gap-1.5 text-[14px]">
                <EnvelopeSimpleIcon size={14} weight="bold" className="shrink-0 text-ink-3" />
                <a className="ul min-w-0 truncate" href={`mailto:${o.customer.email}`}>{o.customer.email}</a>
                <CopyBtn value={o.customer.email} label="email" />
              </div>
            )}
            {o.driveEmail && (
              <div className="flex min-w-0 items-center gap-1.5 text-[14px]">
                <GoogleDriveLogoIcon size={14} weight="bold" className="shrink-0 text-ink-3" />
                <span className="min-w-0 truncate"><span className="text-ink-3">Drive: </span><b className="font-semibold">{o.driveEmail}</b></span>
                <CopyBtn value={o.driveEmail} label="Drive email" />
              </div>
            )}
            {o.ships && a && (
              <div className="mt-1.5 flex items-start gap-1.5 border-t border-line pt-2.5 text-[14px] leading-relaxed">
                <MapPinIcon size={14} weight="bold" className="mt-1 shrink-0 text-ink-3" />
                <address className="not-italic">{a.line1}{a.line2 && <>, {a.line2}</>}<br />{a.city}, {a.state} <span className="num font-semibold">{a.pincode}</span></address>
                <CopyBtn value={`${o.customer?.name}\n${a.line1}${a.line2 ? `, ${a.line2}` : ''}\n${a.city}, ${a.state} ${a.pincode}\n+91 ${o.customer?.phone}`} label="address" />
              </div>
            )}
          </div>
        </div>

        <div className="flex flex-col gap-3 lg:border-l lg:border-line lg:pl-5">
          <div className="flex flex-col gap-1">
            <label htmlFor={`n-${o.id}`} className={LABEL}>Private note</label>
            <textarea id={`n-${o.id}`} className={`${INPUT} !h-auto min-h-[64px] resize-y py-2 leading-snug`} rows={2} value={note} onChange={(e) => setNote(e.target.value)} maxLength={2000} placeholder="Only admins see this" />
          </div>
          <div className="flex items-center justify-end gap-3">
            <SaveState state={state} />
            {dirty && <button type="button" className="text-[13.5px] font-semibold text-ink-3 underline-offset-2 hover:text-ink hover:underline" onClick={() => setNote(o.adminNote ?? '')}>Reset</button>}
            <button type="button" className="btn disabled:cursor-not-allowed disabled:opacity-45 s ghost !min-h-10 !px-5 !text-[14px]" disabled={!dirty || state === 'saving'} onClick={saveNote}>Save note</button>
          </div>
          {err && <ErrorBox text={err} />}
          {legacy && (
            <p className="rounded-[12px] bg-paper px-3 py-2 text-[12.5px] text-ink-3">
              Before accounts: {OLD_F[o.fulfilment] ?? o.fulfilment}{o.tracking && <>, tracking <span className="font-mono text-ink-2">{o.tracking}</span></>}
            </p>
          )}
          {(showAccess || showShip) && (
            <button type="button" onClick={() => setOpen((v) => !v)} aria-expanded={open} aria-controls={`m-${o.id}`}
              className={`btn s !min-h-11 !text-[14.5px] lg:mt-auto ${open ? 'ink' : ''}`}>
              {open ? 'Close' : showAccess && showShip ? 'Manage access and shipment' : showShip ? 'Manage shipment' : 'Manage access'}
              <CaretDownIcon size={14} weight="bold" className={`transition-transform ${open ? 'rotate-180' : ''}`} />
            </button>
          )}
        </div>
      </div>
      <AnimatePresence initial={false}>
        {open && (
          <motion.div id={`m-${o.id}`} initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.35, ease: EASE }} className="overflow-hidden">
            <div className={`grid gap-3 border-t border-line bg-paper-2/60 p-3 sm:p-4 ${showAccess && showShip ? 'xl:grid-cols-2' : ''}`}>
              {showAccess && <AccessPanel o={o} tpl={tpl} onSaved={onSaved} />}
              {showShip && <ShipmentPanel o={o} onSaved={onSaved} />}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </li>
  );
}
