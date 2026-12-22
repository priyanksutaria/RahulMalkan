import { ArrowClockwiseIcon, LightningIcon, WarningIcon } from '@phosphor-icons/react';
import { useCallback, useEffect, useState } from 'react';
import { bySlug } from '../../data/catalog';
import { type ProductAccess, adminProductAccess, adminPutProductAccess } from '../../lib/api';
import { LinkRows, cleanLinks, linkProblem } from './Fulfil';
import { Empty, ErrorBox, INPUT, LABEL, SaveState, Sk, Spin, Toggle, useFail } from './ui';

/**
 * Access templates per product: the links, note and validity that prefill an order's access panel.
 * With auto-share on, the API sends them to the student the moment the payment succeeds.
 */
export default function Products() {
  const fail = useFail();
  const [items, setItems] = useState<ProductAccess[] | null>(null);
  const [err, setErr] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  const load = useCallback(() => {
    setLoading(true); setErr(null);
    adminProductAccess().then(setItems).catch((e) => setErr(fail(e))).finally(() => setLoading(false));
  }, []); // eslint-disable-line
  useEffect(load, [load]);

  const kindOf = (p: ProductAccess) => p.kind ?? bySlug(p.slug)?.kind;
  const list = (items ?? []).filter((p) => kindOf(p) !== 'book');
  const books = (items ?? []).length - list.length;

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="flex flex-col gap-1">
          <h2 className="h text-[28px]">Product access</h2>
          <p className="max-w-[70ch] text-[14.5px] text-ink-2">The Drive folder, PDF links and validity for each product. They fill in the access panel of every new order, so you only check and press share.</p>
        </div>
        <button type="button" onClick={load} className="btn s ghost !min-h-10 !px-4 !text-[14px] disabled:opacity-45" disabled={loading}>
          {loading ? <Spin size={15} /> : <ArrowClockwiseIcon size={15} weight="bold" />} Refresh
        </button>
      </div>
      {err ? <ErrorBox text={err} retry={load} />
        : !items ? <div className="flex flex-col gap-2">{[0, 1, 2].map((i) => <div key={i} className="flex flex-col gap-3 rounded-[20px] bg-card p-5 ring-1 ring-line"><Sk className="h-5 w-64" /><Sk className="h-10 w-full" /><Sk className="h-10 w-2/3" /></div>)}</div>
        : !list.length ? <Empty title="No products">Products come from the API's products list.</Empty>
        : (
          <ul className="flex flex-col gap-3">
            {list.map((p) => <ProductRow key={p.slug} p={p} onSaved={(n) => setItems((xs) => xs && xs.map((x) => (x.slug === n.slug ? { ...x, ...n } : x)))} />)}
          </ul>
        )}
      {books > 0 && <p className="text-[13px] text-ink-3">{books} {books === 1 ? 'book is' : 'books are'} not listed: books ship by courier and have no online access.</p>}
    </div>
  );
}

function ProductRow({ p, onSaved }: { p: ProductAccess; onSaved: (p: ProductAccess) => void }) {
  const fail = useFail();
  const title = p.title || bySlug(p.slug)?.title || p.slug;
  const [links, setLinks] = useState(p.links.length ? p.links : []);
  const [note, setNote] = useState(p.note);
  const [days, setDays] = useState(String(p.validityDays || ''));
  const [auto, setAuto] = useState(p.autoShare);
  const [state, setState] = useState<'idle' | 'saving' | 'saved' | 'error'>('idle');
  const [err, setErr] = useState<string | null>(null);
  const dirty = JSON.stringify(cleanLinks(links)) !== JSON.stringify(p.links) || note !== p.note || Number(days || 0) !== p.validityDays || auto !== p.autoShare;
  const id = `pa-${p.slug}`;

  async function save() {
    setErr(null);
    const clean = cleanLinks(links);
    if (clean.length || auto) {
      const prob = linkProblem(clean);
      if (prob) { setErr(auto && !clean.length ? 'Auto-share needs at least one link.' : prob); return; }
    }
    const n = Number(days || 0);
    if (!Number.isInteger(n) || n < 0 || n > 3650) { setErr('Validity must be a whole number of days, 0 to 3650.'); return; }
    setState('saving');
    try {
      const item = await adminPutProductAccess(p.slug, { links: clean, note: note.trim(), validityDays: n, autoShare: auto });
      onSaved({ ...p, ...item, links: item?.links ?? clean, note: item?.note ?? note.trim(), validityDays: item?.validityDays ?? n, autoShare: item?.autoShare ?? auto });
      setLinks(clean);
      setState('saved'); setTimeout(() => setState('idle'), 1800);
    } catch (e) { setState('error'); setErr(fail(e)); }
  }

  return (
    <li className="flex flex-col gap-4 rounded-[20px] bg-card p-5 ring-1 ring-line">
      <div className="flex flex-wrap items-center gap-2">
        <h3 className="text-[16.5px] font-bold leading-snug">{title}</h3>
        <span className="font-mono text-[12px] text-ink-3">{p.slug}</span>
        {p.autoShare && <span className="inline-flex items-center gap-1 rounded-full bg-hi px-2.5 py-1 text-[12px] font-bold text-ink"><LightningIcon size={12} weight="fill" /> Auto-share on</span>}
        {!p.links.length && <span className="rounded-full bg-ink/[.07] px-2.5 py-1 text-[12px] font-bold text-ink-2">No links yet</span>}
      </div>
      <fieldset className="flex flex-col gap-3" disabled={state === 'saving'}>
        <legend className="sr-only">Access template for {title}</legend>
        <LinkRows links={links} onChange={setLinks} idBase={id} />
        <div className="grid gap-3 sm:grid-cols-[1fr_170px]">
          <div className="flex flex-col gap-1">
            <label htmlFor={`${id}-note`} className={LABEL}>Note to the student (optional)</label>
            <textarea id={`${id}-note`} rows={2} className={`${INPUT} !h-auto min-h-[64px] resize-y py-2 leading-snug`} value={note} onChange={(e) => setNote(e.target.value)} maxLength={500} />
          </div>
          <div className="flex flex-col gap-1">
            <label htmlFor={`${id}-days`} className={LABEL}>Validity in days</label>
            <input id={`${id}-days`} type="number" min={0} max={3650} inputMode="numeric" className={`${INPUT} num`} value={days} onChange={(e) => setDays(e.target.value.replace(/\D/g, '').slice(0, 4))} placeholder="365" />
            <span className="text-[12px] text-ink-3">Counted from the day access is shared. 0 means no end date.</span>
          </div>
        </div>
        <div className={`flex flex-col gap-2 rounded-[14px] p-3 ${auto ? 'bg-hi' : 'bg-paper'}`}>
          <label className="flex items-center gap-3 text-[14px] font-bold">
            <Toggle on={auto} onChange={setAuto} label={`Auto-share access for ${title} on payment`} />
            Auto-share on payment
          </label>
          <p className="flex items-start gap-2 text-[13px] leading-snug text-ink-2">
            <WarningIcon size={16} weight="fill" className="mt-px shrink-0 text-[#B42318]" />
            <span><b className="text-ink">Sends the links immediately on payment.</b> They are emailed to the student and shown under My courses the moment the payment succeeds, before you check the order. Turn it on only when the links are final. A Drive folder shared with specific people will not open for the student until you add their Google account.</span>
          </p>
        </div>
      </fieldset>
      <div className="flex flex-wrap items-center justify-end gap-3">
        <SaveState state={state} />
        {dirty && state !== 'saving' && <button type="button" className="text-[13.5px] font-semibold text-ink-3 underline-offset-2 hover:text-ink hover:underline" onClick={() => { setLinks(p.links); setNote(p.note); setDays(String(p.validityDays || '')); setAuto(p.autoShare); setErr(null); }}>Reset</button>}
        <button type="button" onClick={save} disabled={!dirty || state === 'saving'} className="btn s !min-h-10 !px-5 !text-[14px] disabled:cursor-not-allowed disabled:opacity-45">Save</button>
      </div>
      {err && <ErrorBox text={err} />}
    </li>
  );
}
