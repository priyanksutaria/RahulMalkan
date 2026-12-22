import { ArrowDownIcon, ArrowSquareOutIcon, ArrowUpIcon, DotsSixVerticalIcon, FilePdfIcon, TrashIcon, UploadSimpleIcon, XIcon } from '@phosphor-icons/react';
import { AnimatePresence, motion } from 'motion/react';
import { type DragEvent, type FormEvent, type ReactNode, useCallback, useEffect, useRef, useState } from 'react';
import { type AdminFreeFile, FREE_EXAMS, FREE_TYPES, adminDeleteFile, adminFiles, adminPatchFile, adminReorderFiles, adminUploadFile, fileSize } from '../../lib/api';
import { EASE } from '../../lib/motion';
import { Empty, ErrorBox, INPUT, LABEL, SELECT, SaveState, Sk, Spin, Toggle, useFail } from './ui';

type Patch = Partial<Pick<AdminFreeFile, 'title' | 'exam' | 'type' | 'active'>>;
type RowState = 'idle' | 'saving' | 'saved' | 'error';

const examOrder = (e: string) => { const i = (FREE_EXAMS as readonly string[]).indexOf(e); return i === -1 ? 99 : i; };
const sortFiles = (l: AdminFreeFile[]) => [...l].sort((a, b) => examOrder(a.exam) - examOrder(b.exam) || (a.order ?? 0) - (b.order ?? 0));

export default function Files() {
  const fail = useFail();
  const [files, setFiles] = useState<AdminFreeFile[] | null>(null);
  const [err, setErr] = useState<string | null>(null);
  const [banner, setBanner] = useState<string | null>(null);
  const [rowState, setRowState] = useState<Record<string, RowState>>({});
  const [showUpload, setShowUpload] = useState(false);
  const drag = useRef<string | null>(null);
  const [over, setOver] = useState<string | null>(null);

  const load = useCallback(() => {
    setErr(null);
    adminFiles().then((l) => { setFiles(sortFiles(l)); if (!l.length) setShowUpload(true); }).catch((e) => setErr(fail(e)));
  }, []);
  useEffect(load, [load]);

  const mark = (id: string, s: RowState) => {
    setRowState((m) => ({ ...m, [id]: s }));
    if (s === 'saved') setTimeout(() => setRowState((m) => (m[id] === 'saved' ? { ...m, [id]: 'idle' } : m)), 1800);
  };

  async function patch(id: string, p: Patch) {
    if (!files) return;
    const before = files;
    let next = files.map((f) => (f.id === id ? { ...f, ...p } : f));
    if (p.exam) next = sortFiles(next.map((f) => (f.id === id ? { ...f, order: 1e6 } : f))); // moved exam: goes to the end of its new group
    setFiles(next);
    mark(id, 'saving');
    try {
      await adminPatchFile(id, p);
      mark(id, 'saved');
    } catch (e) {
      setFiles(before);
      mark(id, 'error');
      setBanner(fail(e));
    }
  }

  async function reorder(next: AdminFreeFile[]) {
    if (!files) return;
    const before = files;
    const withOrder = next.map((f, i) => ({ ...f, order: i }));
    setFiles(withOrder);
    try { await adminReorderFiles(withOrder.map((f) => f.id)); }
    catch (e) { setFiles(before); setBanner(`Order not saved. ${fail(e)}`); }
  }

  function move(id: string, dir: -1 | 1) {
    if (!files) return;
    const i = files.findIndex((f) => f.id === id);
    const j = i + dir;
    if (j < 0 || j >= files.length || files[j].exam !== files[i].exam) return;
    const next = [...files];
    [next[i], next[j]] = [next[j], next[i]];
    reorder(next);
  }

  function dropOn(targetId: string) {
    const src = drag.current;
    drag.current = null; setOver(null);
    if (!files || !src || src === targetId) return;
    const a = files.find((f) => f.id === src), b = files.find((f) => f.id === targetId);
    if (!a || !b || a.exam !== b.exam) return;
    const next = files.filter((f) => f.id !== src);
    const at = next.findIndex((f) => f.id === targetId);
    const from = files.indexOf(a), to = files.indexOf(b);
    next.splice(from < to ? at + 1 : at, 0, a);
    reorder(next);
  }

  async function remove(id: string) {
    if (!files) return;
    mark(id, 'saving');
    try {
      await adminDeleteFile(id);
      setFiles((l) => (l ? l.filter((f) => f.id !== id) : l));
    } catch (e) {
      mark(id, 'error');
      setBanner(fail(e));
    }
  }

  const groups = files ? [...new Set(files.map((f) => f.exam))].sort((a, b) => examOrder(a) - examOrder(b)) : [];
  const live = files?.filter((f) => f.active !== false).length ?? 0;

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 className="h text-[28px]">Free library</h2>
          <p className="mt-1 text-[14.5px] text-ink-2">
            {files ? <><span className="num font-bold text-ink">{files.length}</span> files, <span className="num font-bold text-ink">{live}</span> live on the Free page. Drag a row or use the arrows to reorder within an exam.</> : 'Loading files'}
          </p>
        </div>
        <button type="button" className={`btn disabled:cursor-not-allowed disabled:opacity-45 s ${showUpload ? 'ghost' : ''}`} onClick={() => setShowUpload((v) => !v)} aria-expanded={showUpload}>
          {showUpload ? <><XIcon size={16} weight="bold" /> Close upload</> : <><UploadSimpleIcon size={17} weight="bold" /> Upload PDF</>}
        </button>
      </div>

      <AnimatePresence initial={false}>
        {showUpload && (
          <motion.div key="up" initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.4, ease: EASE }} className="overflow-hidden">
            <Upload onDone={(f) => { if (f) setFiles((l) => sortFiles([...(l ?? []), f])); else load(); }} />
          </motion.div>
        )}
      </AnimatePresence>

      {banner && (
        <div className="flex items-start gap-2">
          <div className="flex-1"><ErrorBox text={banner} /></div>
          <button type="button" aria-label="Dismiss" onClick={() => setBanner(null)} className="grid h-11 w-11 place-items-center rounded-full hover:bg-ink/[.06]"><XIcon size={16} weight="bold" /></button>
        </div>
      )}

      {err ? <ErrorBox text={err} retry={load} />
        : !files ? (
          <div className="flex flex-col gap-2">{[0, 1, 2, 3, 4].map((i) => <div key={i} className="flex items-center gap-4 rounded-[16px] bg-card px-4 py-4 ring-1 ring-line"><Sk className="h-5 w-5" /><Sk className="h-4 flex-1" /><Sk className="h-4 w-24" /><Sk className="h-6 w-11 rounded-full" /></div>)}</div>
        ) : !files.length ? (
          <Empty title="No files yet">Upload the first PDF above. It goes straight to R2 and shows on the Free page.</Empty>
        ) : (
          groups.map((g) => {
            const rows = files.filter((f) => f.exam === g);
            return (
              <section key={g} aria-label={g} className="flex flex-col gap-2">
                <div className="flex items-baseline gap-3 px-1">
                  <h3 className="h text-[19px]">{g === 'All' ? 'All exams' : g}</h3>
                  <span className="num text-[13px] font-semibold text-ink-3">{rows.length} {rows.length === 1 ? 'file' : 'files'}</span>
                </div>
                <div className="hidden grid-cols-[28px_minmax(0,1fr)_150px_150px_76px_120px_136px] gap-3 px-4 text-[12px] font-bold text-ink-3 lg:grid">
                  <span /><span>Title</span><span>Type</span><span>Exam</span><span className="text-right">Size</span><span>Live</span><span className="text-right">Actions</span>
                </div>
                <ul className="flex flex-col gap-1.5">
                  {rows.map((f, i) => (
                    <Row key={f.id} f={f} first={i === 0} last={i === rows.length - 1} state={rowState[f.id] ?? 'idle'} over={over === f.id}
                      onPatch={(p) => patch(f.id, p)} onMove={(d) => move(f.id, d)} onDelete={() => remove(f.id)}
                      onDragStart={() => { drag.current = f.id; }}
                      onDragOver={(e) => { const src = files.find((x) => x.id === drag.current); if (src && src.exam === f.exam) { e.preventDefault(); setOver(f.id); } }}
                      onDrop={() => dropOn(f.id)}
                      onDragEnd={() => { drag.current = null; setOver(null); }} />
                  ))}
                </ul>
              </section>
            );
          })
        )}
    </div>
  );
}

function Row({ f, first, last, state, over, onPatch, onMove, onDelete, onDragStart, onDragOver, onDrop, onDragEnd }: {
  f: AdminFreeFile; first: boolean; last: boolean; state: RowState; over: boolean;
  onPatch: (p: Patch) => void; onMove: (d: -1 | 1) => void; onDelete: () => void;
  onDragStart: () => void; onDragOver: (e: DragEvent) => void; onDrop: () => void; onDragEnd: () => void;
}) {
  const [title, setTitle] = useState(f.title);
  const [armed, setArmed] = useState(false);
  const [confirm, setConfirm] = useState(false);
  useEffect(() => setTitle(f.title), [f.title]);
  const active = f.active !== false;
  const saveTitle = () => { const t = title.trim(); if (t.length >= 2 && t !== f.title) onPatch({ title: t }); else setTitle(f.title); };

  return (
    <li
      draggable={armed}
      onDragStart={(e) => { e.dataTransfer.effectAllowed = 'move'; e.dataTransfer.setData('text/plain', f.id); onDragStart(); }}
      onDragOver={onDragOver} onDrop={(e) => { e.preventDefault(); onDrop(); }} onDragEnd={() => { setArmed(false); onDragEnd(); }}
      className={`rounded-[16px] bg-card ring-1 transition-[box-shadow,opacity] ${over ? 'ring-2 ring-brand' : 'ring-line'} ${active ? '' : 'opacity-70'}`}
    >
      <div className="grid grid-cols-[28px_minmax(0,1fr)_auto] items-center gap-x-3 gap-y-2.5 px-4 py-3 lg:grid-cols-[28px_minmax(0,1fr)_150px_150px_76px_120px_136px]">
        <span
          onPointerDown={() => setArmed(true)} onPointerUp={() => setArmed(false)}
          className="row-span-3 grid h-full cursor-grab place-items-center text-ink-3 hover:text-ink active:cursor-grabbing lg:row-span-1" aria-hidden="true" title="Drag to reorder">
          <DotsSixVerticalIcon size={20} weight="bold" />
        </span>

        <div className="col-span-2 flex min-w-0 items-center gap-2 lg:col-span-1">
          <FilePdfIcon size={18} weight="fill" className="shrink-0 text-brand" aria-hidden="true" />
          <label className="sr-only" htmlFor={`t-${f.id}`}>Title</label>
          <input id={`t-${f.id}`} value={title} onChange={(e) => setTitle(e.target.value)} onBlur={saveTitle}
            onKeyDown={(e) => { if (e.key === 'Enter') (e.target as HTMLInputElement).blur(); if (e.key === 'Escape') { setTitle(f.title); (e.target as HTMLInputElement).blur(); } }}
            className="h-9 min-w-0 flex-1 rounded-[10px] bg-transparent px-2 text-[15px] font-semibold outline-none ring-1 ring-transparent hover:ring-line-2 focus:bg-paper focus:ring-2 focus:ring-brand" />
        </div>

        <div className="col-span-2 col-start-2 grid grid-cols-2 gap-2 lg:col-span-2 lg:col-start-auto lg:grid-cols-[150px_150px] lg:gap-3">
          <label className="sr-only" htmlFor={`ty-${f.id}`}>Type</label>
          <select id={`ty-${f.id}`} value={f.type} onChange={(e) => onPatch({ type: e.target.value })} className={`${SELECT} !h-9`}>
            {[...new Set([...FREE_TYPES, f.type])].map((t) => <option key={t}>{t}</option>)}
          </select>
          <label className="sr-only" htmlFor={`ex-${f.id}`}>Exam</label>
          <select id={`ex-${f.id}`} value={f.exam} onChange={(e) => onPatch({ exam: e.target.value })} className={`${SELECT} !h-9`}>
            {[...new Set([...FREE_EXAMS, f.exam])].map((t) => <option key={t}>{t}</option>)}
          </select>
        </div>

        <span className="num col-start-2 text-[13.5px] text-ink-3 lg:col-start-auto lg:text-right">{fileSize(f.size) || 'n/a'}</span>

        <div className="hidden items-center gap-2 lg:flex">
          <Toggle on={active} onChange={(v) => onPatch({ active: v })} label={`Show ${f.title} on the Free page`} />
          <SaveState state={state} />
        </div>

        <div className="col-start-3 flex items-center justify-end gap-0.5 lg:col-start-auto">
          <span className="mr-2 flex items-center gap-2 lg:hidden">
            <SaveState state={state} />
            <Toggle on={active} onChange={(v) => onPatch({ active: v })} label={`Show ${f.title} on the Free page`} />
          </span>
          <IconBtn label="Move up" disabled={first} onClick={() => onMove(-1)}><ArrowUpIcon size={15} weight="bold" /></IconBtn>
          <IconBtn label="Move down" disabled={last} onClick={() => onMove(1)}><ArrowDownIcon size={15} weight="bold" /></IconBtn>
          <a href={f.url} target="_blank" rel="noopener" aria-label={`Open ${f.title}`} title="Open PDF" className="grid h-8 w-8 place-items-center rounded-full text-ink-3 hover:bg-ink/[.07] hover:text-ink"><ArrowSquareOutIcon size={15} weight="bold" /></a>
          <IconBtn label={`Delete ${f.title}`} danger onClick={() => setConfirm(true)}><TrashIcon size={15} weight="bold" /></IconBtn>
        </div>
      </div>

      <AnimatePresence initial={false}>
        {confirm && (
          <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.3, ease: EASE }} className="overflow-hidden">
            <div role="alertdialog" aria-label={`Delete ${f.title}`} className="mx-3 mb-3 flex flex-wrap items-center justify-between gap-3 rounded-[12px] bg-[#FDECEA] px-4 py-3 text-[14px] text-[#8A1C12]">
              <span className="max-w-[70ch]"><b>Delete "{f.title}"?</b> This deletes the PDF from R2 storage for good. Its link stops working everywhere it has been shared. To only hide it, switch off Live instead.</span>
              <span className="flex gap-2">
                <button type="button" className="btn disabled:cursor-not-allowed disabled:opacity-45 s ghost !min-h-9 !px-4 !text-[13.5px]" onClick={() => setConfirm(false)} autoFocus>Cancel</button>
                <button type="button" className="btn disabled:cursor-not-allowed disabled:opacity-45 s !min-h-9 !bg-[#B42318] !px-4 !text-[13.5px]" disabled={state === 'saving'} onClick={() => { onDelete(); setConfirm(false); }}>Delete from R2</button>
              </span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </li>
  );
}

function IconBtn({ label, onClick, disabled, danger, children }: { label: string; onClick: () => void; disabled?: boolean; danger?: boolean; children: ReactNode }) {
  return (
    <button type="button" aria-label={label} title={label} onClick={onClick} disabled={disabled}
      className={`grid h-8 w-8 place-items-center rounded-full text-ink-3 transition-colors disabled:pointer-events-none disabled:opacity-30 ${danger ? 'hover:bg-[#FDECEA] hover:text-[#B42318]' : 'hover:bg-ink/[.07] hover:text-ink'}`}>
      {children}
    </button>
  );
}

const titleFrom = (name: string) => name.replace(/\.pdf$/i, '').replace(/\s*\(\d+\)$/, '').replace(/[-_]+/g, ' ').replace(/\s+/g, ' ').trim();

function Upload({ onDone }: { onDone: (f: AdminFreeFile | null) => void }) {
  const fail = useFail();
  const input = useRef<HTMLInputElement>(null);
  const job = useRef<{ abort: () => void } | null>(null);
  const [file, setFile] = useState<File | null>(null);
  const [exam, setExam] = useState<string>('CA Final');
  const [type, setType] = useState<string>('Text book');
  const [title, setTitle] = useState('');
  const [progress, setProgress] = useState<number | null>(null);
  const [err, setErr] = useState<string | null>(null);
  const [ok, setOk] = useState<string | null>(null);
  const [hot, setHot] = useState(false);

  const pick = (f?: File | null) => {
    setErr(null); setOk(null);
    if (!f) return;
    if (!/\.pdf$/i.test(f.name) && f.type !== 'application/pdf') { setErr('Only PDF files can be uploaded.'); return; }
    setFile(f);
    if (!title.trim()) setTitle(titleFrom(f.name));
  };

  async function submit(e: FormEvent) {
    e.preventDefault();
    if (!file) { setErr('Choose a PDF first.'); return; }
    if (title.trim().length < 2) { setErr('Enter a title (at least 2 characters).'); return; }
    setErr(null); setOk(null); setProgress(0);
    const j = adminUploadFile({ file, exam, type, title: title.trim() }, setProgress);
    job.current = j;
    try {
      const f = await j.promise;
      setOk(`Uploaded "${title.trim()}". It is live on the Free page.`);
      setFile(null); setTitle(''); if (input.current) input.current.value = '';
      onDone(f);
    } catch (e2) {
      setErr(fail(e2));
    } finally {
      setProgress(null); job.current = null;
    }
  }

  const uploading = progress !== null;
  return (
    <form onSubmit={submit} className="grid gap-4 rounded-[20px] bg-card p-5 ring-1 ring-line lg:grid-cols-[1.1fr_1.4fr]">
      <label
        onDragOver={(e) => { e.preventDefault(); setHot(true); }} onDragLeave={() => setHot(false)}
        onDrop={(e) => { e.preventDefault(); setHot(false); pick(e.dataTransfer.files?.[0]); }}
        className={`flex min-h-[150px] cursor-pointer flex-col items-center justify-center gap-2 rounded-[16px] border-2 border-dashed px-4 py-6 text-center transition-colors ${hot ? 'border-brand bg-brand/5' : 'border-line-2 hover:border-ink-3'}`}>
        <input ref={input} type="file" accept="application/pdf,.pdf" className="sr-only" onChange={(e) => pick(e.target.files?.[0])} disabled={uploading} />
        <FilePdfIcon size={30} weight="fill" className="text-brand" />
        {file ? <><span className="max-w-full truncate text-[15px] font-bold">{file.name}</span><span className="num text-[13px] text-ink-3">{fileSize(file.size)}. Click to choose another.</span></>
          : <><span className="text-[15px] font-bold">Drop a PDF here or click to choose</span><span className="text-[13px] text-ink-3">Up to 200 MB. Saved to R2 under the exam folder.</span></>}
      </label>

      <div className="flex flex-col gap-3">
        <div className="flex flex-col gap-1">
          <label htmlFor="up-title" className={LABEL}>Title shown on the Free page</label>
          <input id="up-title" className={INPUT} value={title} onChange={(e) => setTitle(e.target.value)} placeholder="FR Compiler 4.0 · Vol I" disabled={uploading} />
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div className="flex flex-col gap-1">
            <label htmlFor="up-exam" className={LABEL}>Exam</label>
            <select id="up-exam" className={SELECT} value={exam} onChange={(e) => setExam(e.target.value)} disabled={uploading}>{FREE_EXAMS.map((x) => <option key={x}>{x}</option>)}</select>
          </div>
          <div className="flex flex-col gap-1">
            <label htmlFor="up-type" className={LABEL}>Type</label>
            <select id="up-type" className={SELECT} value={type} onChange={(e) => setType(e.target.value)} disabled={uploading}>{FREE_TYPES.map((x) => <option key={x}>{x}</option>)}</select>
          </div>
        </div>

        {uploading ? (
          <div className="flex items-center gap-3 pt-1">
            <div className="h-2.5 flex-1 overflow-hidden rounded-full bg-ink/[.08]" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round((progress ?? 0) * 100)} aria-label="Upload progress">
              <div className="h-full rounded-full bg-brand transition-[width] duration-200" style={{ width: `${Math.round((progress ?? 0) * 100)}%` }} />
            </div>
            <span className="num w-12 text-right text-[13.5px] font-bold">{(progress ?? 0) >= 1 ? <Spin size={14} /> : `${Math.round((progress ?? 0) * 100)}%`}</span>
            <button type="button" className="btn disabled:cursor-not-allowed disabled:opacity-45 s ghost !min-h-9 !px-4 !text-[13.5px]" onClick={() => job.current?.abort()}>Cancel</button>
          </div>
        ) : (
          <button type="submit" className="btn disabled:cursor-not-allowed disabled:opacity-45 s mt-1 self-start" disabled={!file}><UploadSimpleIcon size={16} weight="bold" /> Upload to R2</button>
        )}
        {(progress ?? 0) >= 1 && <p className="text-[13px] text-ink-3" role="status">Sent. Saving to R2.</p>}
        {err && <ErrorBox text={err} />}
        {ok && <p className="text-[14px] font-semibold text-brand" role="status">{ok}</p>}
      </div>
    </form>
  );
}
