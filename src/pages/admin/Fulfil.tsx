import { ArrowCounterClockwiseIcon, EnvelopeSimpleIcon, LinkSimpleIcon, PaperPlaneTiltIcon, PlusIcon, ProhibitIcon, TrashIcon, TruckIcon } from '@phosphor-icons/react';
import { useMemo, useState } from 'react';
import {
  type AccessLink, type AdminOrder, type ProductAccess, SHIP_LABEL, SHIP_PATH, SHIP_STATUS, type ShipStatus,
  adminAddShipEvent, adminDeleteShipEvent, adminRevokeAccess, adminShareAccess, adminUpdateShipment,
} from '../../lib/api';
import { ErrorBox, INPUT, LABEL, SELECT, Spin, Toggle, useFail, when } from './ui';

/* ---------- dates: the admin works in India time ---------- */

const IST = 'Asia/Kolkata';
/** ISO -> "2027-01-15" in India time, for <input type="date">. */
export const isoToDate = (iso?: string | null) => (iso && !Number.isNaN(new Date(iso).getTime()) ? new Date(iso).toLocaleDateString('en-CA', { timeZone: IST }) : '');
/** "2027-01-15" -> end of that day in India time, as ISO. */
export const dateToIso = (d: string) => (d ? new Date(`${d}T23:59:59+05:30`).toISOString() : null);
const addDays = (n: number) => isoToDate(new Date(Date.now() + n * 86_400_000).toISOString());
/** Now as a datetime-local value in the browser's zone. */
const nowLocal = () => { const d = new Date(); d.setSeconds(0, 0); return new Date(d.getTime() - d.getTimezoneOffset() * 60_000).toISOString().slice(0, 16); };

/* ---------- link rows, shared with the Products tab ---------- */

export const linkProblem = (links: AccessLink[]) => {
  if (!links.length) return 'Add at least one link.';
  const i = links.findIndex((l) => !l.label.trim() || !/^https:\/\/\S+$/i.test(l.url.trim()));
  if (i >= 0) return `Link ${i + 1}: give it a label and a full https:// address.`;
  return null;
};
export const cleanLinks = (links: AccessLink[]) => links.map((l) => ({ label: l.label.trim(), url: l.url.trim() })).filter((l) => l.label || l.url);

export function LinkRows({ links, onChange, idBase, disabled }: { links: AccessLink[]; onChange: (l: AccessLink[]) => void; idBase: string; disabled?: boolean }) {
  const set = (i: number, k: keyof AccessLink, v: string) => onChange(links.map((l, j) => (j === i ? { ...l, [k]: v } : l)));
  return (
    <div className="flex flex-col gap-2">
      {links.map((l, i) => (
        <div key={i} className="grid grid-cols-[1fr_auto] gap-2 rounded-[14px] bg-paper p-2.5 sm:grid-cols-[minmax(0,.8fr)_minmax(0,1.4fr)_auto] sm:items-end">
          <div className="flex flex-col gap-1">
            <label htmlFor={`${idBase}-l${i}`} className={LABEL}>Label</label>
            <input id={`${idBase}-l${i}`} className={INPUT} value={l.label} onChange={(e) => set(i, 'label', e.target.value)} placeholder="Drive folder" maxLength={80} disabled={disabled} />
          </div>
          <div className="col-span-2 row-start-2 flex flex-col gap-1 sm:col-span-1 sm:row-start-auto">
            <label htmlFor={`${idBase}-u${i}`} className={LABEL}>Link</label>
            <input id={`${idBase}-u${i}`} className={`${INPUT} font-mono !text-[13px]`} value={l.url} onChange={(e) => set(i, 'url', e.target.value)} placeholder="https://drive.google.com/..." inputMode="url" spellCheck={false} disabled={disabled} />
          </div>
          <button type="button" onClick={() => onChange(links.filter((_, j) => j !== i))} disabled={disabled} aria-label={`Remove link ${i + 1}`}
            className="col-start-2 row-start-1 grid h-10 w-10 place-items-center self-end rounded-full text-ink-3 hover:bg-[#FDECEA] hover:text-[#B42318] sm:col-start-auto sm:row-start-auto">
            <TrashIcon size={16} weight="bold" />
          </button>
        </div>
      ))}
      <button type="button" onClick={() => onChange([...links, { label: links.length ? 'PDF notes' : 'Drive folder', url: '' }])} disabled={disabled}
        className="inline-flex min-h-10 items-center gap-1.5 self-start rounded-full px-3 text-[13.5px] font-bold text-brand hover:bg-brand/10">
        <PlusIcon size={14} weight="bold" /> Add link
      </button>
    </div>
  );
}

/* ---------- access ---------- */

const ACCESS_LABEL = { pending: 'Waiting for access', shared: 'Access shared', revoked: 'Access revoked' } as const;
export const ACCESS_CLS = { pending: 'bg-hi text-ink', shared: 'bg-brand text-white', revoked: 'bg-ink/[.07] text-ink-2' } as const;

export function AccessPanel({ o, tpl, onSaved }: { o: AdminOrder; tpl?: ProductAccess; onSaved: (o: AdminOrder) => void }) {
  const fail = useFail();
  const a = o.access;
  const status = a?.status ?? 'pending';
  const fromTpl = status === 'pending' && !a?.links.length && !!tpl?.links.length;
  const initial = () => ({
    links: a?.links.length ? a.links : tpl?.links.length ? tpl.links : [{ label: 'Drive folder', url: '' }],
    note: a?.note || (fromTpl ? tpl?.note ?? '' : ''),
    until: isoToDate(a?.validUntil) || (tpl?.validityDays ? addDays(tpl.validityDays) : ''),
  });
  const [form, setForm] = useState(initial);
  const [busy, setBusy] = useState<'' | 'mail' | 'save' | 'revoke'>('');
  const [err, setErr] = useState<string | null>(null);
  const [ok, setOk] = useState<string | null>(null);
  const [revoking, setRevoking] = useState(false);
  const [revokeNote, setRevokeNote] = useState('');

  const clean = cleanLinks(form.links);
  // Live batches can be shared as a note alone (timetable, where to join); otherwise links must be complete.
  const problem = clean.length ? linkProblem(clean) : form.note.trim() ? null : 'Add at least one link, or a note.';

  async function share(notify: boolean) {
    setErr(null); setOk(null);
    if (problem) { setErr(problem); return; }
    setBusy(notify ? 'mail' : 'save');
    try {
      const n = await adminShareAccess(o.id, { links: clean, note: form.note.trim(), validUntil: dateToIso(form.until), notify });
      onSaved(n);
      setOk(notify ? `Shared and emailed to ${o.customer?.email}.` : 'Saved. No email sent.');
    } catch (e) { setErr(fail(e)); } finally { setBusy(''); }
  }

  async function revoke() {
    setErr(null); setOk(null); setBusy('revoke');
    try {
      const n = await adminRevokeAccess(o.id, revokeNote.trim() || undefined);
      onSaved(n); setRevoking(false); setRevokeNote('');
      setOk('Access revoked. The links are hidden from the student.');
    } catch (e) { setErr(fail(e)); } finally { setBusy(''); }
  }

  const id = `acc-${o.id}`;
  return (
    <section className="flex flex-col gap-4 rounded-[16px] bg-card p-4 ring-1 ring-line" aria-labelledby={`${id}-h`}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h4 id={`${id}-h`} className="flex items-center gap-2 text-[15.5px] font-bold"><LinkSimpleIcon size={17} weight="bold" className="text-brand" /> Course access</h4>
        <span className={`rounded-full px-2.5 py-1 text-[12px] font-bold ${ACCESS_CLS[status]}`}>{ACCESS_LABEL[status]}</span>
      </div>
      {a?.sharedAt && <p className="-mt-2 text-[13px] text-ink-3">Shared {when(a.sharedAt)}{a.validUntil && <>, valid until {isoToDate(a.validUntil)}</>}</p>}
      {fromTpl && <p className="-mt-1 rounded-[12px] bg-paper px-3 py-2 text-[13px] text-ink-2">Filled in from the product template. Check before sharing.</p>}
      {!tpl?.links.length && status === 'pending' && <p className="-mt-1 rounded-[12px] bg-paper px-3 py-2 text-[13px] text-ink-2">No template for this product yet. Add one in the Products tab to skip typing next time.</p>}

      <fieldset className="flex flex-col gap-3" disabled={!!busy}>
        <legend className="sr-only">Links for the student</legend>
        <LinkRows links={form.links} onChange={(links) => setForm((f) => ({ ...f, links }))} idBase={id} />
        <div className="grid gap-3 sm:grid-cols-[1fr_170px]">
          <div className="flex flex-col gap-1">
            <label htmlFor={`${id}-note`} className={LABEL}>Note to the student (optional)</label>
            <textarea id={`${id}-note`} rows={2} className={`${INPUT} !h-auto min-h-[64px] resize-y py-2 leading-snug`} value={form.note} onChange={(e) => setForm((f) => ({ ...f, note: e.target.value }))} maxLength={500} placeholder="Open the Drive link while signed in to the Google account above." />
          </div>
          <div className="flex flex-col gap-1">
            <label htmlFor={`${id}-until`} className={LABEL}>Valid until</label>
            <input id={`${id}-until`} type="date" className={INPUT} value={form.until} onChange={(e) => setForm((f) => ({ ...f, until: e.target.value }))} />
            {tpl?.validityDays ? <button type="button" className="self-start text-[12.5px] font-semibold text-brand hover:underline" onClick={() => setForm((f) => ({ ...f, until: addDays(tpl.validityDays) }))}>{tpl.validityDays} days from today</button> : null}
          </div>
        </div>
      </fieldset>

      <div className="flex flex-wrap items-center gap-2">
        <button type="button" className="btn s !min-h-10 !px-4 !text-[14px] disabled:opacity-45" disabled={!!busy} onClick={() => share(true)}>
          {busy === 'mail' ? <Spin size={15} /> : <PaperPlaneTiltIcon size={15} weight="bold" />} {status === 'shared' ? 'Update and email student' : 'Share and email student'}
        </button>
        <button type="button" className="btn s ghost !min-h-10 !px-4 !text-[14px] disabled:opacity-45" disabled={!!busy} onClick={() => share(false)}>
          {busy === 'save' ? <Spin size={15} /> : null} Save without email
        </button>
        {tpl?.links.length ? (
          <button type="button" disabled={!!busy} onClick={() => setForm({ links: tpl.links, note: tpl.note, until: tpl.validityDays ? addDays(tpl.validityDays) : form.until })}
            className="inline-flex min-h-10 items-center gap-1.5 rounded-full px-3 text-[13.5px] font-semibold text-ink-2 hover:bg-ink/[.06] hover:text-ink">
            <ArrowCounterClockwiseIcon size={14} weight="bold" /> Use template
          </button>
        ) : null}
        {status === 'shared' && !revoking && (
          <button type="button" disabled={!!busy} onClick={() => setRevoking(true)} className="ml-auto inline-flex min-h-10 items-center gap-1.5 rounded-full px-3 text-[13.5px] font-bold text-[#B42318] hover:bg-[#FDECEA]">
            <ProhibitIcon size={15} weight="bold" /> Revoke
          </button>
        )}
      </div>
      {revoking && (
        <div className="flex flex-col gap-2 rounded-[14px] bg-[#FDECEA] p-3 text-[#8A1C12]">
          <p className="text-[13.5px] font-semibold">Revoke access? The links disappear from the student's My courses. Remove them from the Drive folder sharing too.</p>
          <label htmlFor={`${id}-rnote`} className="text-[12.5px] font-bold">Reason shown to the student (optional)</label>
          <input id={`${id}-rnote`} className={INPUT} value={revokeNote} onChange={(e) => setRevokeNote(e.target.value)} maxLength={300} placeholder="Refunded on request" />
          <div className="flex gap-2">
            <button type="button" onClick={revoke} disabled={!!busy} className="btn s !min-h-9 !bg-[#B42318] !px-4 !text-[13.5px]">{busy === 'revoke' ? <Spin size={14} /> : null} Revoke access</button>
            <button type="button" onClick={() => setRevoking(false)} disabled={!!busy} className="min-h-9 px-3 text-[13.5px] font-semibold underline">Keep it</button>
          </div>
        </div>
      )}
      {ok && <p role="status" className="text-[13.5px] font-semibold text-brand">{ok}</p>}
      {err && <ErrorBox text={err} />}
    </section>
  );
}

/* ---------- shipment ---------- */

export const SHIP_CLS: Record<ShipStatus, string> = {
  pending: 'bg-hi text-ink', packed: 'bg-hi text-ink', dispatched: 'bg-brand/10 text-brand', in_transit: 'bg-brand/10 text-brand',
  out_for_delivery: 'bg-brand/10 text-brand', delivered: 'bg-ink text-white', delivery_failed: 'bg-[#FDECEA] text-[#8A1C12]',
  returned: 'bg-[#FDECEA] text-[#8A1C12]', cancelled: 'bg-ink/[.07] text-ink-2',
};
const COURIERS = ['DTDC', 'Delhivery', 'India Post (Speed Post)', 'Blue Dart', 'Professional Couriers', 'Shree Maruti Courier', 'Ekart', 'Xpressbees', 'Trackon'];

function nextStatus(s: ShipStatus): ShipStatus {
  const i = SHIP_PATH.indexOf(s);
  if (s === 'delivery_failed') return 'out_for_delivery';
  return i >= 0 && i < SHIP_PATH.length - 1 ? SHIP_PATH[i + 1] : s;
}

export function ShipmentPanel({ o, onSaved }: { o: AdminOrder; onSaved: (o: AdminOrder) => void }) {
  const fail = useFail();
  const s = o.shipment;
  const cur: ShipStatus = s?.status ?? 'pending';
  const [d, setD] = useState({ courier: s?.courier ?? '', awb: s?.awb ?? '', trackingUrl: s?.trackingUrl ?? '', expectedBy: isoToDate(s?.expectedBy) });
  const [ev, setEv] = useState(() => ({ status: nextStatus(cur), location: '', note: '', at: nowLocal(), notify: true }));
  const [busy, setBusy] = useState<'' | 'details' | 'event' | string>('');
  const [err, setErr] = useState<string | null>(null);
  const [ok, setOk] = useState<string | null>(null);
  const [confirmDel, setConfirmDel] = useState<string | null>(null);
  const events = useMemo(() => [...(s?.events ?? [])].reverse(), [s?.events]);
  const dirty = d.courier !== (s?.courier ?? '') || d.awb !== (s?.awb ?? '') || d.trackingUrl !== (s?.trackingUrl ?? '') || d.expectedBy !== isoToDate(s?.expectedBy);
  const urlBad = !!d.trackingUrl.trim() && !/^https?:\/\/\S+$/i.test(d.trackingUrl.trim());
  const needsAwb = ['dispatched', 'in_transit', 'out_for_delivery'].includes(ev.status) && (!d.courier.trim() || !d.awb.trim());

  const details = () => ({ courier: d.courier.trim(), awb: d.awb.trim(), trackingUrl: d.trackingUrl.trim(), expectedBy: d.expectedBy ? dateToIso(d.expectedBy) : null });

  async function saveDetails() {
    setErr(null); setOk(null);
    if (urlBad) { setErr('The tracking link must start with https://'); return; }
    setBusy('details');
    try { onSaved(await adminUpdateShipment(o.id, details())); setOk('Parcel details saved. No email sent.'); }
    catch (e) { setErr(fail(e)); } finally { setBusy(''); }
  }

  async function addEvent() {
    setErr(null); setOk(null);
    if (urlBad) { setErr('The tracking link must start with https://'); return; }
    const at = ev.at ? new Date(ev.at) : new Date();
    if (Number.isNaN(at.getTime())) { setErr('Check the date and time.'); return; }
    setBusy('event');
    try {
      const n = await adminAddShipEvent(o.id, { status: ev.status, location: ev.location.trim(), note: ev.note.trim(), at: at.toISOString(), notify: ev.notify, ...details() });
      onSaved(n);
      setOk(`${SHIP_LABEL[ev.status]} added${ev.notify ? `, student emailed` : ', no email sent'}.`);
      setEv({ status: nextStatus(ev.status), location: '', note: '', at: nowLocal(), notify: true });
    } catch (e) { setErr(fail(e)); } finally { setBusy(''); }
  }

  async function del(eventId: string) {
    setErr(null); setOk(null); setBusy(eventId);
    try { onSaved(await adminDeleteShipEvent(o.id, eventId)); setConfirmDel(null); setOk('Update deleted.'); }
    catch (e) { setErr(fail(e)); } finally { setBusy(''); }
  }

  const id = `shp-${o.id}`;
  return (
    <section className="flex flex-col gap-4 rounded-[16px] bg-card p-4 ring-1 ring-line" aria-labelledby={`${id}-h`}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h4 id={`${id}-h`} className="flex items-center gap-2 text-[15.5px] font-bold"><TruckIcon size={17} weight="bold" className="text-brand" /> Shipment</h4>
        <span className={`rounded-full px-2.5 py-1 text-[12px] font-bold ${SHIP_CLS[cur]}`}>{SHIP_LABEL[cur]}</span>
      </div>

      <fieldset className="grid gap-3 sm:grid-cols-2" disabled={!!busy}>
        <legend className="sr-only">Parcel details</legend>
        <div className="flex flex-col gap-1">
          <label htmlFor={`${id}-c`} className={LABEL}>Courier</label>
          <input id={`${id}-c`} list={`${id}-cl`} className={INPUT} value={d.courier} onChange={(e) => setD({ ...d, courier: e.target.value })} maxLength={60} placeholder="DTDC" />
          <datalist id={`${id}-cl`}>{COURIERS.map((c) => <option key={c} value={c} />)}</datalist>
        </div>
        <div className="flex flex-col gap-1">
          <label htmlFor={`${id}-a`} className={LABEL}>AWB or tracking number</label>
          <input id={`${id}-a`} className={`${INPUT} font-mono`} value={d.awb} onChange={(e) => setD({ ...d, awb: e.target.value })} maxLength={60} spellCheck={false} />
        </div>
        <div className="flex flex-col gap-1">
          <label htmlFor={`${id}-u`} className={LABEL}>Tracking link (optional)</label>
          <input id={`${id}-u`} className={`${INPUT} font-mono !text-[13px] ${urlBad ? '!ring-2 !ring-[#B42318]' : ''}`} value={d.trackingUrl} onChange={(e) => setD({ ...d, trackingUrl: e.target.value })} placeholder="https://" inputMode="url" spellCheck={false} />
        </div>
        <div className="flex flex-col gap-1">
          <label htmlFor={`${id}-x`} className={LABEL}>Expected by (optional)</label>
          <input id={`${id}-x`} type="date" className={INPUT} value={d.expectedBy} onChange={(e) => setD({ ...d, expectedBy: e.target.value })} />
        </div>
        <div className="sm:col-span-2">
          <button type="button" onClick={saveDetails} disabled={!dirty || !!busy} className="btn s ghost !min-h-9 !px-4 !text-[13.5px] disabled:opacity-45">{busy === 'details' ? <Spin size={14} /> : null} Save details</button>
          <span className="ml-3 text-[12.5px] text-ink-3">Saving details sends no email. Adding an update below also saves them.</span>
        </div>
      </fieldset>

      <fieldset className="flex flex-col gap-3 rounded-[14px] bg-paper p-3" disabled={!!busy}>
        <legend className="float-left mb-1 text-[14px] font-bold">Add update</legend>
        <div className="clear-both grid gap-3 sm:grid-cols-2">
          <div className="flex flex-col gap-1">
            <label htmlFor={`${id}-s`} className={LABEL}>Status</label>
            <select id={`${id}-s`} className={SELECT} value={ev.status} onChange={(e) => setEv({ ...ev, status: e.target.value as ShipStatus })}>
              {SHIP_STATUS.map((x) => <option key={x} value={x}>{SHIP_LABEL[x]}</option>)}
            </select>
          </div>
          <div className="flex flex-col gap-1">
            <label htmlFor={`${id}-t`} className={LABEL}>Date and time</label>
            <input id={`${id}-t`} type="datetime-local" className={INPUT} value={ev.at} onChange={(e) => setEv({ ...ev, at: e.target.value })} />
          </div>
          <div className="flex flex-col gap-1">
            <label htmlFor={`${id}-l`} className={LABEL}>Location (optional)</label>
            <input id={`${id}-l`} className={INPUT} value={ev.location} onChange={(e) => setEv({ ...ev, location: e.target.value })} maxLength={80} placeholder="Mumbai hub" />
          </div>
          <div className="flex flex-col gap-1">
            <label htmlFor={`${id}-n`} className={LABEL}>Note for the student (optional)</label>
            <input id={`${id}-n`} className={INPUT} value={ev.note} onChange={(e) => setEv({ ...ev, note: e.target.value })} maxLength={300} placeholder="Two boxes, FR notes and question bank" />
          </div>
        </div>
        {needsAwb && <p className="text-[13px] font-semibold text-ink-2">Tip: fill in courier and AWB above so the student's email includes them.</p>}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <label className="flex items-center gap-2.5 text-[13.5px] font-semibold">
            <Toggle on={ev.notify} onChange={(v) => setEv({ ...ev, notify: v })} label="Email the student about this update" />
            <span className="flex items-center gap-1.5"><EnvelopeSimpleIcon size={15} weight="bold" className="text-ink-3" /> Email the student</span>
          </label>
          <button type="button" onClick={addEvent} disabled={!!busy} className="btn s !min-h-10 !px-4 !text-[14px] disabled:opacity-45">{busy === 'event' ? <Spin size={15} /> : <PlusIcon size={15} weight="bold" />} Add update</button>
        </div>
      </fieldset>

      {ok && <p role="status" className="text-[13.5px] font-semibold text-brand">{ok}</p>}
      {err && <ErrorBox text={err} />}

      <div>
        <div className="mb-2 text-[13px] font-bold text-ink-3">History, newest first</div>
        {events.length ? (
          <ol className="flex flex-col gap-1.5">
            {events.map((e) => (
              <li key={e.id} className="flex items-start gap-3 rounded-[12px] bg-paper px-3 py-2">
                <span className={`mt-0.5 shrink-0 rounded-full px-2 py-0.5 text-[11.5px] font-bold ${SHIP_CLS[e.status]}`}>{SHIP_LABEL[e.status]}</span>
                <div className="min-w-0 flex-1 text-[13.5px] leading-snug">
                  <div className="font-semibold">{when(e.at)}{e.location && <span className="font-normal text-ink-2">, {e.location}</span>}</div>
                  {e.note && <div className="text-ink-2">{e.note}</div>}
                </div>
                {confirmDel === e.id ? (
                  <span className="flex shrink-0 items-center gap-1">
                    <button type="button" onClick={() => del(e.id)} disabled={!!busy} className="rounded-full bg-[#B42318] px-2.5 py-1 text-[12px] font-bold text-white">{busy === e.id ? <Spin size={12} /> : 'Delete'}</button>
                    <button type="button" onClick={() => setConfirmDel(null)} className="px-1.5 text-[12px] font-semibold underline">Keep</button>
                  </span>
                ) : (
                  <button type="button" onClick={() => setConfirmDel(e.id)} disabled={!!busy} aria-label={`Delete update ${SHIP_LABEL[e.status]} of ${when(e.at)}`}
                    className="grid h-8 w-8 shrink-0 place-items-center rounded-full text-ink-3 hover:bg-[#FDECEA] hover:text-[#B42318]"><TrashIcon size={14} weight="bold" /></button>
                )}
              </li>
            ))}
          </ol>
        ) : <p className="text-[13.5px] text-ink-3">No updates yet. The student sees “Order received”.</p>}
      </div>
    </section>
  );
}
