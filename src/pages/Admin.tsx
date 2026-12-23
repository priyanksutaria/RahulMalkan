import { ChalkboardTeacherIcon, EyeIcon, EyeSlashIcon, FilePdfIcon, LinkSimpleIcon, LockSimpleIcon, ReceiptIcon, SignOutIcon } from '@phosphor-icons/react';
import { motion } from 'motion/react';
import { type FormEvent, useCallback, useEffect, useState } from 'react';
import { adminLogin, adminToken } from '../lib/api';
import { EASE } from '../lib/motion';
import Files from './admin/Files';
import LiveBatches from './admin/LiveBatches';
import Orders from './admin/Orders';
import Products from './admin/Products';
import { AuthCtx, ErrorBox, Spin } from './admin/ui';

type Tab = 'orders' | 'batches' | 'products' | 'files';
const TAB_KEY = 'rm-admin-tab';

/** Private admin panel at /admin: orders (access and shipments), live batches, product access templates, free library. Not linked anywhere and kept out of search. */
export default function Admin() {
  const [token, setToken] = useState<string | null>(() => adminToken.get());
  const [why, setWhy] = useState<string | null>(null);

  useEffect(() => {
    const m = document.createElement('meta');
    m.name = 'robots';
    m.content = 'noindex, nofollow';
    document.head.appendChild(m);
    const title = document.title;
    document.title = 'Admin · Prof. Rahul Malkan';
    return () => { m.remove(); document.title = title; };
  }, []);

  const logout = useCallback((msg?: string) => { adminToken.clear(); setToken(null); setWhy(msg ?? null); }, []);

  if (!token) return <Login note={why} onIn={(t) => { setToken(t); setWhy(null); }} />;
  return <AuthCtx.Provider value={logout}><Panel onLogout={() => logout()} /></AuthCtx.Provider>;
}

function Login({ note, onIn }: { note: string | null; onIn: (t: string) => void }) {
  const [pw, setPw] = useState('');
  const [show, setShow] = useState(false);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  async function submit(e: FormEvent) {
    e.preventDefault();
    if (!pw || busy) return;
    setBusy(true); setErr(null);
    try { onIn(await adminLogin(pw)); }
    catch (e2) { setErr(e2 instanceof Error ? e2.message : 'Could not sign in.'); setBusy(false); }
  }

  return (
    <div className="grid min-h-[100dvh] place-items-center bg-paper px-5 py-16">
      <motion.form onSubmit={submit} initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, ease: EASE }}
        className="flex w-full max-w-[420px] flex-col gap-6 rounded-[28px] bg-card p-8 ring-1 ring-line shadow-[0_40px_80px_-50px_rgba(12,12,16,.5)]">
        <div className="flex items-center gap-3">
          <span className="grid h-11 w-11 place-items-center rounded-full bg-brand text-white"><LockSimpleIcon size={19} weight="bold" /></span>
          <div>
            <div className="mono text-[11px] text-ink-3">Prof. Rahul Malkan</div>
            <div className="h text-[20px]">Admin</div>
          </div>
        </div>
        <h1 className="d text-[52px]">Sign in.</h1>
        {note && <p className="-mt-2 rounded-[14px] bg-paper-2 px-4 py-3 text-[14.5px] text-ink-2" role="status">{note}</p>}
        <div className="flex flex-col gap-1.5">
          <label htmlFor="a-pw" className="text-[14px] font-bold text-ink-2">Password</label>
          <div className="relative">
            <input id="a-pw" type={show ? 'text' : 'password'} autoComplete="current-password" autoFocus value={pw} onChange={(e) => setPw(e.target.value)}
              aria-invalid={!!err} aria-describedby={err ? 'a-err' : undefined}
              className={`h-[52px] w-full rounded-[14px] bg-paper px-4 pr-12 text-[16px] outline-none ring-1 ring-line-2 focus:ring-2 focus:ring-brand ${err ? '!ring-2 !ring-[#B42318]' : ''}`} />
            <button type="button" onClick={() => setShow((s) => !s)} aria-label={show ? 'Hide password' : 'Show password'}
              className="absolute right-1.5 top-1/2 grid h-10 w-10 -translate-y-1/2 place-items-center rounded-full text-ink-3 hover:bg-ink/[.06] hover:text-ink">
              {show ? <EyeSlashIcon size={18} weight="bold" /> : <EyeIcon size={18} weight="bold" />}
            </button>
          </div>
          {err && <div id="a-err"><ErrorBox text={err} /></div>}
        </div>
        <button type="submit" className="btn disabled:cursor-not-allowed disabled:opacity-45 w-full" disabled={!pw || busy}>{busy ? <><Spin size={18} /> Signing in</> : 'Sign in'}</button>
      </motion.form>
    </div>
  );
}

function Panel({ onLogout }: { onLogout: () => void }) {
  const [tab, setTab] = useState<Tab>(() => { const t = sessionStorage.getItem(TAB_KEY); return t === 'files' || t === 'products' || t === 'batches' ? t : 'orders'; });
  useEffect(() => { try { sessionStorage.setItem(TAB_KEY, tab); } catch { /* ignore */ } }, [tab]);
  const tabs: { id: Tab; label: string; icon: typeof ReceiptIcon }[] = [
    { id: 'orders', label: 'Orders', icon: ReceiptIcon },
    { id: 'batches', label: 'Live batches', icon: ChalkboardTeacherIcon },
    { id: 'products', label: 'Products', icon: LinkSimpleIcon },
    { id: 'files', label: 'Free files', icon: FilePdfIcon },
  ];

  return (
    <div className="min-h-[100dvh] bg-paper text-[15px]">
      <header className="sticky top-0 z-30 border-b border-line bg-paper/90 backdrop-blur">
        <div className="mx-auto flex max-w-[1280px] flex-wrap items-center gap-x-6 gap-y-3 px-5 py-3 lg:px-8">
          <div className="flex items-center gap-2.5">
            <span className="d text-[22px] leading-none">Rahul Malkan</span>
            <span className="tag brand">Admin</span>
          </div>
          <div role="tablist" aria-label="Admin sections" className="order-3 flex w-full gap-1.5 sm:order-none sm:w-auto">
            {tabs.map((t) => (
              <button key={t.id} role="tab" id={`tab-${t.id}`} aria-selected={tab === t.id} aria-controls={`panel-${t.id}`} onClick={() => setTab(t.id)}
                className="chip flex flex-1 items-center justify-center gap-2 !min-h-10 !px-4 !text-[14px] sm:flex-none">
                <t.icon size={16} weight="bold" />{t.label}
              </button>
            ))}
          </div>
          <button type="button" onClick={onLogout} className="ml-auto flex h-10 items-center gap-2 rounded-full px-3 text-[14px] font-semibold text-ink-2 hover:bg-ink/[.06] hover:text-ink">
            <SignOutIcon size={16} weight="bold" /> Sign out
          </button>
        </div>
      </header>
      <div className="mx-auto max-w-[1280px] px-5 pb-20 pt-8 lg:px-8">
        <div role="tabpanel" id={`panel-${tab}`} aria-labelledby={`tab-${tab}`}>
          {tab === 'orders' ? <Orders /> : tab === 'batches' ? <LiveBatches /> : tab === 'products' ? <Products /> : <Files />}
        </div>
      </div>
    </div>
  );
}
