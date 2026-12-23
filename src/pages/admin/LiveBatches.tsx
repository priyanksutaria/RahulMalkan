import { ArrowClockwiseIcon, EyeIcon, EyeSlashIcon, PencilSimpleIcon, PlusIcon, TrashIcon } from '@phosphor-icons/react';
import { type FormEvent, useCallback, useEffect, useId, useState } from 'react';
import {
  type AdminLiveBatch, BATCH_EXAMS, BATCH_MODES, BATCH_STATUS, type BatchInput,
  adminBatches, adminCreateBatch, adminDeleteBatch, adminPatchBatch,
} from '../../lib/api';
import { inr, withGst } from '../../data/catalog';
import { Empty, ErrorBox, INPUT, LABEL, SELECT, Sk, Spin, Toggle, useFail } from './ui';

/**
 * Live batches on /live. Add a batch with its start date, timings and fee; with online
 * payment on, students reserve a seat through the normal checkout. Hide a batch when it
 * is over. A batch with orders cannot be deleted, so its orders keep their product.
 */
export default function LiveBatches() {
  const fail = useFail();
  const [items, setItems] = useState<AdminLiveBatch[] | null>(null);
  const [err, setErr] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [adding, setAdding] = useState(false);
  const [editing, setEditing] = useState<string | null>(null);

  const load = useCallback(() => {
    setLoading(true); setErr(null);
    adminBatches().then(setItems).catch((e) => setErr(fail(e))).finally(() => setLoading(false));
  }, []); // eslint-disable-line
  useEffect(load, [load]);

  const replace = (b: AdminLiveBatch) => setItems((xs) => xs && xs.map((x) => (x.id === b.id ? b : x)));

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="flex flex-col gap-1">
          <h2 className="h text-[28px]">Live batches</h2>
          <p className="max-w-[70ch] text-[14.5px] text-ink-2">Every batch shown on the Live batches page. Visible batches appear there soonest start first. Hide a batch once it is over.</p>
        </div>
        <div className="flex gap-2">
          <button type="button" onClick={load} className="btn s ghost !min-h-10 !px-4 !text-[14px] disabled:opacity-45" disabled={loading}>
            {loading ? <Spin size={15} /> : <ArrowClockwiseIcon size={15} weight="bold" />} Refresh
          </button>
          {!adding && <button type="button" onClick={() => { setAdding(true); setEditing(null); }} className="btn s !min-h-10 !px-4 !text-[14px]"><PlusIcon size={15} weight="bold" /> Add batch</button>}
        </div>
      </div>

      {adding && (
        <BatchForm
          title="New batch"
          onCancel={() => setAdding(false)}
          onSave={async (body) => { const b = await adminCreateBatch(body as BatchInput); setItems((xs) => [b, ...(xs ?? [])]); setAdding(false); }}
        />
      )}

      {err ? <ErrorBox text={err} retry={load} />
        : !items ? <div className="flex flex-col gap-2">{[0, 1].map((i) => <div key={i} className="flex flex-col gap-3 rounded-[20px] bg-card p-5 ring-1 ring-line"><Sk className="h-5 w-64" /><Sk className="h-4 w-80" /></div>)}</div>
        : !items.length ? !adding && <Empty title="No live batches yet">Add a batch with its start date and fee. It shows on the Live batches page as soon as you save it.</Empty>
        : (
          <ul className="flex flex-col gap-3">
            {items.map((b) => editing === b.id
              ? (
                <li key={b.id}>
                  <BatchForm title={`Edit ${b.title}`} initial={b} onCancel={() => setEditing(null)}
                    onSave={async (patch) => { replace(await adminPatchBatch(b.id, patch)); setEditing(null); }} />
                </li>
              )
              : <BatchRow key={b.id} b={b} onEdit={() => { setEditing(b.id); setAdding(false); }} onChanged={replace} onDeleted={() => setItems((xs) => xs && xs.filter((x) => x.id !== b.id))} />)}
          </ul>
        )}
    </div>
  );
}

const dayOf = (iso: string) => new Date(iso).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' });
const statusLabel = (s: string) => BATCH_STATUS.find(([k]) => k === s)?.[1] ?? s;

function BatchRow({ b, onEdit, onChanged, onDeleted }: { b: AdminLiveBatch; onEdit: () => void; onChanged: (b: AdminLiveBatch) => void; onDeleted: () => void }) {
  const fail = useFail();
  const [busy, setBusy] = useState<'vis' | 'del' | null>(null);
  const [err, setErr] = useState<string | null>(null);
  const [confirm, setConfirm] = useState(false);

  async function toggleVisible() {
    setBusy('vis'); setErr(null);
    try { onChanged(await adminPatchBatch(b.id, { visible: !b.visible })); } catch (e) { setErr(fail(e)); } finally { setBusy(null); }
  }
  async function remove() {
    setBusy('del'); setErr(null);
    try { await adminDeleteBatch(b.id); onDeleted(); } catch (e) { setErr(fail(e)); setConfirm(false); setBusy(null); }
  }

  return (
    <li className={`flex flex-col gap-3 rounded-[20px] bg-card p-5 ring-1 ring-line ${b.visible ? '' : 'opacity-70'}`}>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex min-w-0 flex-col gap-1.5">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="text-[16.5px] font-bold leading-snug">{b.title}</h3>
            <span className="rounded-full bg-ink/[.07] px-2.5 py-1 text-[12px] font-bold text-ink-2">{b.exam}</span>
            <span className={`rounded-full px-2.5 py-1 text-[12px] font-bold ${b.status === 'full' ? 'bg-ink/[.07] text-ink-2' : 'bg-hi text-ink'}`}>{statusLabel(b.status)}</span>
            {!b.visible && <span className="rounded-full bg-ink text-white px-2.5 py-1 text-[12px] font-bold">Hidden</span>}
          </div>
          <p className="text-[14px] text-ink-2">
            Starts {dayOf(b.startDate)}{b.schedule && `. ${b.schedule}`}{b.duration && `. ${b.duration}`}. {b.modeLabel}.
          </p>
          <p className="text-[14px] text-ink-2">
            {b.fee ? <><b className="num text-ink">{inr(b.fee)}</b> + GST ({inr(b.total ?? withGst(b.fee))} in all)</> : 'No fee shown'}
            {'. '}{b.payOnline ? 'Online payment on.' : 'Enquiry only, no online payment.'}
          </p>
          <span className="font-mono text-[12px] text-ink-3">{b.slug}</span>
        </div>
        <div className="flex flex-wrap items-center gap-1.5">
          <button type="button" onClick={onEdit} className="btn s ghost !min-h-9 !px-3.5 !text-[13.5px]"><PencilSimpleIcon size={14} weight="bold" /> Edit</button>
          <button type="button" onClick={toggleVisible} disabled={!!busy} className="btn s ghost !min-h-9 !px-3.5 !text-[13.5px] disabled:opacity-45">
            {busy === 'vis' ? <Spin size={14} /> : b.visible ? <EyeSlashIcon size={14} weight="bold" /> : <EyeIcon size={14} weight="bold" />} {b.visible ? 'Hide' : 'Show'}
          </button>
          {!confirm
            ? <button type="button" onClick={() => setConfirm(true)} disabled={!!busy} aria-label={`Delete ${b.title}`} className="grid h-9 w-9 place-items-center rounded-full text-ink-3 hover:bg-[#FDECEA] hover:text-[#B42318] disabled:opacity-45"><TrashIcon size={16} weight="bold" /></button>
            : (
              <span className="flex items-center gap-1.5 rounded-full bg-[#FDECEA] py-1 pl-3 pr-1 text-[13px] font-semibold text-[#8A1C12]">
                Delete for good?
                <button type="button" onClick={remove} disabled={!!busy} className="rounded-full bg-[#B42318] px-3 py-1.5 text-[12.5px] font-bold text-white disabled:opacity-60">{busy === 'del' ? <Spin size={13} /> : 'Delete'}</button>
                <button type="button" onClick={() => setConfirm(false)} className="rounded-full px-2.5 py-1.5 text-[12.5px] font-bold hover:bg-white/60">Keep</button>
              </span>
            )}
        </div>
      </div>
      {err && <ErrorBox text={err} />}
    </li>
  );
}

type Draft = {
  title: string; exam: string; subject: string; startDate: string; schedule: string; duration: string; mode: BatchInput['mode'];
  fee: string; mrp: string; blurb: string; highlights: string; status: BatchInput['status']; payOnline: boolean; visible: boolean;
};

const toDraft = (b?: AdminLiveBatch): Draft => ({
  title: b?.title ?? '', exam: b?.exam ?? 'CA Inter', subject: b?.subject ?? '', startDate: b?.startDate?.slice(0, 10) ?? '',
  schedule: b?.schedule ?? '', duration: b?.duration ?? '', mode: b?.mode ?? 'both',
  fee: b?.fee ? String(b.fee) : '', mrp: b?.mrp ? String(b.mrp) : '', blurb: b?.blurb ?? '',
  highlights: (b?.highlights ?? []).join('\n'), status: b?.status ?? 'enrolling', payOnline: b?.payOnline ?? true, visible: b?.visible ?? true,
});

const toBody = (d: Draft): BatchInput => ({
  title: d.title.trim(), exam: d.exam, subject: d.subject.trim(), startDate: d.startDate, schedule: d.schedule.trim(), duration: d.duration.trim(),
  mode: d.mode, fee: d.fee ? Number(d.fee) : null, mrp: d.mrp ? Number(d.mrp) : null, blurb: d.blurb.trim(),
  highlights: d.highlights.split('\n').map((h) => h.trim()).filter(Boolean), status: d.status, payOnline: d.payOnline, visible: d.visible,
});

function BatchForm({ title, initial, onSave, onCancel }: { title: string; initial?: AdminLiveBatch; onSave: (body: Partial<BatchInput>) => Promise<void>; onCancel: () => void }) {
  const fail = useFail();
  const id = useId();
  const [d, setD] = useState<Draft>(() => toDraft(initial));
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const set = <K extends keyof Draft>(k: K, v: Draft[K]) => setD((x) => ({ ...x, [k]: v }));
  const fee = Number(d.fee);
  const points = d.highlights.split('\n').filter((h) => h.trim()).length;

  async function submit(e: FormEvent) {
    e.preventDefault();
    setErr(null);
    if (d.title.trim().length < 3) return setErr('Give the batch a title.');
    if (!d.startDate) return setErr('Pick the start date.');
    if (d.fee && !(fee >= 0)) return setErr('Fee must be a number.');
    if (d.payOnline && !(fee > 0)) return setErr('Add the fee to take payment online, or turn off online payment.');
    if (points > 8) return setErr('Keep it to 8 points at most.');
    setBusy(true);
    try {
      const body = toBody(d);
      if (initial) {
        const before = toBody(toDraft(initial));
        const patch = Object.fromEntries(Object.entries(body).filter(([k, v]) => JSON.stringify(v) !== JSON.stringify(before[k as keyof BatchInput])));
        if (!Object.keys(patch).length) { onCancel(); return; }
        await onSave(patch);
      } else await onSave(body);
    } catch (e2) { setErr(fail(e2)); setBusy(false); }
  }

  const field = (k: keyof Draft, label: string, props: { placeholder?: string; type?: string; help?: string; max?: number } = {}) => (
    <div className="flex flex-col gap-1">
      <label htmlFor={`${id}-${k}`} className={LABEL}>{label}</label>
      <input id={`${id}-${k}`} type={props.type === 'decimal' ? 'text' : props.type ?? 'text'} inputMode={props.type === 'decimal' ? 'decimal' : undefined} className={`${INPUT} ${props.type === 'decimal' ? 'num' : ''}`} value={d[k] as string}
        onChange={(e) => set(k, (props.type === 'decimal' ? e.target.value.replace(/[^\d.]/g, '') : e.target.value) as never)} placeholder={props.placeholder} maxLength={props.max} />
      {props.help && <span className="text-[12px] text-ink-3">{props.help}</span>}
    </div>
  );

  return (
    <form onSubmit={submit} className="flex flex-col gap-5 rounded-[20px] bg-card p-5 ring-2 ring-brand">
      <h3 className="h text-[20px]">{title}</h3>
      <fieldset disabled={busy} className="flex flex-col gap-4">
        <legend className="sr-only">{title}</legend>
        <div className="grid gap-3 md:grid-cols-[2fr_1fr_1fr]">
          {field('title', 'Title', { placeholder: 'e.g. CA Inter Group 1', max: 90 })}
          <div className="flex flex-col gap-1">
            <label htmlFor={`${id}-exam`} className={LABEL}>Exam</label>
            <select id={`${id}-exam`} className={SELECT} value={d.exam} onChange={(e) => set('exam', e.target.value)}>{BATCH_EXAMS.map((x) => <option key={x}>{x}</option>)}</select>
          </div>
          {field('startDate', 'Start date', { type: 'date' })}
        </div>
        <div className="grid gap-3 md:grid-cols-3">
          {field('subject', 'Subject (optional)', { placeholder: 'e.g. Advanced Accounting', max: 60 })}
          {field('schedule', 'Days and timings', { placeholder: 'e.g. Mon to Fri, 7am to 10am', max: 90 })}
          {field('duration', 'Duration', { placeholder: 'e.g. 4 months', max: 40 })}
        </div>
        <div className="grid gap-3 md:grid-cols-4">
          <div className="flex flex-col gap-1">
            <label htmlFor={`${id}-mode`} className={LABEL}>Where</label>
            <select id={`${id}-mode`} className={SELECT} value={d.mode} onChange={(e) => set('mode', e.target.value as Draft['mode'])}>{BATCH_MODES.map(([k, l]) => <option key={k} value={k}>{l}</option>)}</select>
          </div>
          {field('fee', 'Fee in ₹, excluding GST', { type: 'decimal', placeholder: 'e.g. 21186.44', help: fee > 0 ? `${inr(withGst(fee))} with 18% GST` : 'Leave empty to hide the fee' })}
          {field('mrp', 'Struck-out price (optional)', { type: 'decimal', placeholder: 'e.g. 25000' })}
          <div className="flex flex-col gap-1">
            <label htmlFor={`${id}-status`} className={LABEL}>Seats</label>
            <select id={`${id}-status`} className={SELECT} value={d.status} onChange={(e) => set('status', e.target.value as Draft['status'])}>{BATCH_STATUS.map(([k, l]) => <option key={k} value={k}>{l}</option>)}</select>
          </div>
        </div>
        <div className="grid gap-3 md:grid-cols-2">
          <div className="flex flex-col gap-1">
            <label htmlFor={`${id}-blurb`} className={LABEL}>Short description (optional)</label>
            <textarea id={`${id}-blurb`} rows={3} maxLength={300} className={`${INPUT} !h-auto min-h-[84px] resize-y py-2 leading-snug`} value={d.blurb} onChange={(e) => set('blurb', e.target.value)} placeholder="e.g. Face to face in Kandivali, or live online. Ask questions in class." />
          </div>
          <div className="flex flex-col gap-1">
            <label htmlFor={`${id}-hl`} className={LABEL}>Points, one per line (up to 8)</label>
            <textarea id={`${id}-hl`} rows={3} className={`${INPUT} !h-auto min-h-[84px] resize-y py-2 leading-snug`} value={d.highlights} onChange={(e) => set('highlights', e.target.value)} placeholder={'e.g. Full syllabus with RTP and MTP questions\nPrinted notes included\nRecordings of every class'} />
            <span className={`text-[12px] ${points > 8 ? 'font-bold text-[#B42318]' : 'text-ink-3'}`}>{points} of 8</span>
          </div>
        </div>
        <div className="flex flex-wrap gap-x-8 gap-y-3">
          <label className="flex items-center gap-3 text-[14px] font-bold"><Toggle on={d.payOnline} onChange={(v) => set('payOnline', v)} label="Take payment online" />Take payment online (Reserve a seat)</label>
          <label className="flex items-center gap-3 text-[14px] font-bold"><Toggle on={d.visible} onChange={(v) => set('visible', v)} label="Show on the website" />Show on the website</label>
        </div>
        {!d.payOnline && <p className="-mt-1 text-[13px] text-ink-2">Without online payment the card shows an "Ask about this batch" button that opens the WhatsApp enquiry form.</p>}
      </fieldset>
      {err && <ErrorBox text={err} />}
      <div className="flex flex-wrap justify-end gap-2">
        <button type="button" onClick={onCancel} disabled={busy} className="btn s ghost !min-h-10 !px-5 !text-[14px]">Cancel</button>
        <button type="submit" disabled={busy} className="btn s !min-h-10 !px-5 !text-[14px] disabled:opacity-45">{busy ? <><Spin size={15} /> Saving</> : initial ? 'Save changes' : 'Add batch'}</button>
      </div>
    </form>
  );
}
