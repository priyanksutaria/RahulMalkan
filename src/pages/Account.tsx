import { ArrowClockwiseIcon, BooksIcon, PackageIcon, UserIcon } from '@phosphor-icons/react';
import { motion } from 'motion/react';
import { type KeyboardEvent, useCallback, useEffect, useRef, useState } from 'react';
import { Navigate, useLocation, useSearchParams } from 'react-router';
import { ApiError, type StudentOrder, myOrders } from '../lib/api';
import { firstName, useAuth } from '../lib/auth';
import { EASE } from '../lib/motion';
import MyCourses from './account/Courses';
import OrdersTab from './account/Orders';
import Profile from './account/Profile';
import { ErrorBox, Sk } from './account/shared';

type Tab = 'courses' | 'orders' | 'profile';
const TABS: { id: Tab; label: string; short: string; icon: typeof BooksIcon }[] = [
  { id: 'courses', label: 'My courses', short: 'Courses', icon: BooksIcon },
  { id: 'orders', label: 'Orders and tracking', short: 'Orders', icon: PackageIcon },
  { id: 'profile', label: 'Profile', short: 'Profile', icon: UserIcon },
];
const STALE = 60_000;

/** /account: the student's courses, orders with parcel tracking, and profile. Data comes only from the API. */
export default function Account() {
  const auth = useAuth();
  const loc = useLocation();
  const [params, setParams] = useSearchParams();
  const raw = params.get('tab');
  const tab: Tab = raw === 'orders' || raw === 'profile' ? raw : 'courses';
  const [orders, setOrders] = useState<StudentOrder[] | null>(null);
  const [err, setErr] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const loadedAt = useRef(0);
  const seq = useRef(0);
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);

  useEffect(() => {
    const t = document.title;
    document.title = 'My courses · Prof. Rahul Malkan';
    return () => { document.title = t; };
  }, []);

  const load = useCallback(() => {
    const id = ++seq.current;
    setLoading(true); setErr(null);
    myOrders()
      .then((o) => { if (id === seq.current) { setOrders(o); loadedAt.current = Date.now(); } })
      .catch((e: unknown) => { if (id === seq.current) setErr(e instanceof ApiError && e.status === 0 ? e.message : 'We could not load your orders right now.'); })
      .finally(() => { if (id === seq.current) setLoading(false); });
  }, []);

  const signedIn = auth.status === 'in';
  useEffect(() => { if (signedIn) load(); }, [signedIn, load]);

  // Coming back to the tab after a while picks up new access links or tracking updates.
  useEffect(() => {
    if (!signedIn) return;
    const on = () => { if (document.visibilityState === 'visible' && Date.now() - loadedAt.current > STALE) load(); };
    document.addEventListener('visibilitychange', on);
    return () => document.removeEventListener('visibilitychange', on);
  }, [signedIn, load]);

  if (auth.status === 'out') return <Navigate to={`/signin?next=${encodeURIComponent(loc.pathname + loc.search)}`} replace />;

  const go = (t: Tab) => setParams(t === 'courses' ? {} : { tab: t }, { replace: true, preventScrollReset: true });
  const onKey = (e: KeyboardEvent, i: number) => {
    const d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
    if (!d) return;
    e.preventDefault();
    const n = (i + d + TABS.length) % TABS.length;
    go(TABS[n].id);
    tabRefs.current[n]?.focus();
  };

  const user = auth.user;
  const paidCount = orders?.filter((o) => o.status === 'paid').length;
  const shipOpen = orders?.filter((o) => o.status === 'paid' && o.shipment && !['delivered', 'returned', 'cancelled'].includes(o.shipment.status)).length ?? 0;

  return (
    <section className="wrap flex flex-col gap-8 pb-24 pt-8 lg:gap-10 lg:pb-32 lg:pt-14">
      <div className="flex flex-wrap items-end justify-between gap-6">
        <div className="flex min-w-0 flex-col gap-3">
          {user ? (
            <motion.h1 className="d text-[clamp(44px,6.4vw,92px)] pb-1 leading-[.95]" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, ease: EASE }}>
              Hi, <span className="mark">{firstName(user)}</span>.
            </motion.h1>
          ) : <Sk className="h-[72px] w-[min(420px,80vw)] rounded-[12px]" />}
          {user ? <p className="text-[16px] text-ink-2 [overflow-wrap:anywhere]">Signed in as <b className="text-ink">{user.email}</b></p> : <Sk className="h-5 w-64" />}
        </div>
        {tab !== 'profile' && orders && (
          <button type="button" onClick={load} disabled={loading} className="btn s ghost disabled:opacity-50">
            <ArrowClockwiseIcon size={16} weight="bold" className={loading ? 'animate-spin' : ''} /> Refresh
          </button>
        )}
      </div>

      {auth.error && !user && <ErrorBox text={auth.error} retry={() => void auth.refresh()} />}

      <div role="tablist" aria-label="Your account" className="grid grid-cols-3 gap-1.5 sm:flex sm:flex-wrap sm:gap-2">
        {TABS.map((t, i) => {
          const on = tab === t.id;
          const count = t.id === 'courses' ? paidCount : t.id === 'orders' ? shipOpen || undefined : undefined;
          return (
            <button key={t.id} ref={(el) => { tabRefs.current[i] = el; }} role="tab" id={`acct-tab-${t.id}`} aria-selected={on} aria-controls={`acct-panel-${t.id}`} tabIndex={on ? 0 : -1}
              onClick={() => go(t.id)} onKeyDown={(e) => onKey(e, i)}
              className="chip relative flex items-center justify-center gap-1.5 !min-h-12 !px-2 sm:gap-2 sm:!px-5">
              <t.icon size={18} weight="bold" className="hidden shrink-0 min-[400px]:block" /><span className="sm:hidden">{t.short}</span><span className="hidden sm:inline">{t.label}</span>
              {count ? <span className={`num rounded-full px-2 py-0.5 text-[12px] font-bold ${on ? 'bg-hi text-ink' : 'bg-ink/[.08] text-ink-2'}`}>{count}<span className="sr-only">{t.id === 'orders' ? ' on the way' : ' courses'}</span></span> : null}
            </button>
          );
        })}
      </div>

      <div role="tabpanel" id={`acct-panel-${tab}`} aria-labelledby={`acct-tab-${tab}`} tabIndex={-1} className="outline-none">
        {tab === 'profile' ? (user ? <Profile user={user} /> : <ProfileSkeleton />)
          : err && !orders ? <ErrorBox text={err} retry={load} />
          : !orders ? <ListSkeleton tracking={tab === 'orders'} />
          : (
            <>
              {err && <div className="mb-4"><ErrorBox text={err} retry={load} /></div>}
              {tab === 'courses' ? <MyCourses orders={orders} onTrack={() => go('orders')} /> : <OrdersTab orders={orders} onCourses={() => go('courses')} />}
            </>
          )}
      </div>
    </section>
  );
}

function ListSkeleton({ tracking }: { tracking: boolean }) {
  return (
    <div className="flex flex-col gap-5" aria-busy="true" aria-label="Loading">
      {[0, 1].map((i) => (
        <div key={i} className={`grid gap-5 rounded-[20px] bg-card p-5 ring-1 ring-line ${tracking ? '' : 'md:grid-cols-[280px_1fr]'}`}>
          {!tracking && <Sk className="aspect-[16/10] w-full rounded-[14px]" />}
          <div className="flex flex-col gap-3">
            <Sk className="h-6 w-2/3" />
            <Sk className="h-4 w-1/2" />
            {tracking ? <div className="mt-3 flex flex-col gap-4">{[0, 1, 2, 3].map((j) => <div key={j} className="flex items-center gap-3"><Sk className="h-8 w-8 rounded-full" /><Sk className="h-4 w-40" /></div>)}</div>
              : <div className="mt-3 grid gap-2.5 sm:grid-cols-2"><Sk className="h-[58px] rounded-[16px]" /><Sk className="h-[58px] rounded-[16px]" /></div>}
          </div>
        </div>
      ))}
    </div>
  );
}

function ProfileSkeleton() {
  return (
    <div className="flex flex-col gap-4 rounded-[20px] bg-card p-7 ring-1 ring-line" aria-busy="true" aria-label="Loading">
      {[0, 1, 2, 3].map((i) => <div key={i} className="flex flex-col gap-2"><Sk className="h-4 w-32" /><Sk className="h-[52px] w-full rounded-[14px]" /></div>)}
    </div>
  );
}
