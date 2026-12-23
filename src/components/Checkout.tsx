import { BooksIcon, ChalkboardTeacherIcon, CheckIcon, GoogleDriveLogoIcon, InfoIcon, LockSimpleIcon, MonitorPlayIcon, ShieldCheckIcon, SpinnerGapIcon, TruckIcon, UserCircleIcon, WarningCircleIcon, WhatsappLogoIcon, XIcon } from '@phosphor-icons/react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { type FormEvent, type ReactNode, type Ref, useCallback, useEffect, useId, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { useNavigate } from 'react-router';
import { bySlug } from '../data/catalog';
import { type Address, ApiError, type CreatedOrder, type CreateOrderBody, type Product, type Variant, createOrder, getProducts, rupees, verifyOrder } from '../lib/api';
import { useAuth } from '../lib/auth';
import { EASE } from '../lib/motion';
import { CourseCover } from './Bits';
import SignIn from './SignIn';

/* ---------- Razorpay ---------- */

type RzpResponse = { razorpay_payment_id: string; razorpay_order_id: string; razorpay_signature: string };
type RzpFailure = { error?: { description?: string; reason?: string } };
type RzpInstance = { open: () => void; close?: () => void; on: (event: 'payment.failed', cb: (r: RzpFailure) => void) => void };
type RzpOptions = {
  key: string; order_id: string; amount: number; currency: string; name: string; description: string;
  prefill: { name: string; email: string; contact: string }; notes: Record<string, string>;
  theme: { color: string }; handler: (r: RzpResponse) => void;
  modal: { ondismiss: () => void; escape?: boolean; confirm_close?: boolean };
};
declare global { interface Window { Razorpay?: new (o: RzpOptions) => RzpInstance } }

let rzpScript: Promise<void> | null = null;
function loadRazorpay() {
  if (window.Razorpay) return Promise.resolve();
  if (!rzpScript) {
    rzpScript = new Promise<void>((resolve, reject) => {
      const s = document.createElement('script');
      s.src = 'https://checkout.razorpay.com/v1/checkout.js';
      s.async = true;
      s.onload = () => (window.Razorpay ? resolve() : reject(new Error('no Razorpay')));
      s.onerror = () => { s.remove(); reject(new Error('script failed')); };
      document.head.appendChild(s);
    }).catch((e) => { rzpScript = null; throw e; });
  }
  return rzpScript;
}

/* ---------- product prices (server numbers, cached for 5 minutes) ---------- */

let productCache: { at: number; p: Promise<Product[]> } | null = null;
function loadProducts(fresh = false) {
  if (fresh || !productCache || Date.now() - productCache.at > 300_000) {
    const p = getProducts();
    productCache = { at: Date.now(), p };
    p.catch(() => { productCache = null; });
  }
  return productCache.p;
}

/* ---------- form ---------- */

export const STATES = [
  'Andaman and Nicobar Islands', 'Andhra Pradesh', 'Arunachal Pradesh', 'Assam', 'Bihar', 'Chandigarh', 'Chhattisgarh',
  'Dadra and Nagar Haveli and Daman and Diu', 'Delhi', 'Goa', 'Gujarat', 'Haryana', 'Himachal Pradesh', 'Jammu and Kashmir',
  'Jharkhand', 'Karnataka', 'Kerala', 'Ladakh', 'Lakshadweep', 'Madhya Pradesh', 'Maharashtra', 'Manipur', 'Meghalaya',
  'Mizoram', 'Nagaland', 'Odisha', 'Puducherry', 'Punjab', 'Rajasthan', 'Sikkim', 'Tamil Nadu', 'Telangana', 'Tripura',
  'Uttar Pradesh', 'Uttarakhand', 'West Bengal',
];

type Field = 'name' | 'phone' | 'driveEmail' | 'line1' | 'line2' | 'city' | 'state' | 'pincode';
type Values = Record<Field, string>;
const EMPTY: Values = { name: '', phone: '', driveEmail: '', line1: '', line2: '', city: '', state: '', pincode: '' };
const ORDER: Field[] = ['name', 'phone', 'driveEmail', 'line1', 'line2', 'city', 'state', 'pincode'];
const SAVE_KEY = 'rm-checkout-details';
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

function validate(v: Values, ships: boolean, drive: boolean): Partial<Record<Field, string>> {
  const e: Partial<Record<Field, string>> = {};
  if (v.name.trim().length < 2) e.name = 'Enter your full name.';
  if (!/^[6-9]\d{9}$/.test(v.phone)) e.phone = 'Enter a 10-digit mobile number.';
  if (drive && v.driveEmail.trim() && !EMAIL_RE.test(v.driveEmail.trim())) e.driveEmail = 'Enter a valid Google account email, or clear it to use your sign-in email.';
  if (ships) {
    if (v.line1.trim().length < 5) e.line1 = 'Enter your house or flat number and street.';
    if (v.city.trim().length < 2) e.city = 'Enter your city.';
    if (!v.state) e.state = 'Choose your state.';
    if (!/^[1-9]\d{5}$/.test(v.pincode)) e.pincode = 'Enter 6 digits.';
  }
  return e;
}

function readSaved(): Values {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    // Older saves also held an email; the account owns that now.
    return raw ? { ...EMPTY, ...(JSON.parse(raw) as Partial<Values>), driveEmail: '' } : EMPTY;
  } catch { return EMPTY; }
}

type Stage = 'form' | 'creating' | 'paying' | 'verifying' | 'done';
type Note = { tone: 'info' | 'error'; text: string } | null;
type Done = { number: string; title: string; variant: string; total: number; email: string; ships: boolean; drive: boolean; book: boolean };

const WA = 'https://wa.me/918369095160';

/* ---------- component ---------- */

export default function Checkout({ slug, variantIndex, open, onClose }: { slug: string; variantIndex: number; open: boolean; onClose: () => void }) {
  const reduce = useReducedMotion();
  const auth = useAuth();
  const navigate = useNavigate();
  const signedIn = auth.status === 'in' && !!auth.user;
  const course = bySlug(slug);
  const titleId = useId();
  const panel = useRef<HTMLDivElement>(null);
  const firstField = useRef<HTMLInputElement>(null);
  const created = useRef<{ sig: string; order: CreatedOrder } | null>(null);

  const [product, setProduct] = useState<Product | null>(null);
  const [loadErr, setLoadErr] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [values, setValues] = useState<Values>(readSaved);
  const [touched, setTouched] = useState<Partial<Record<Field, boolean>>>({});
  const [submitted, setSubmitted] = useState(false);
  const [stage, setStage] = useState<Stage>('form');
  const [note, setNote] = useState<Note>(null);
  const [done, setDone] = useState<Done | null>(null);
  const [mobile, setMobile] = useState(() => typeof window !== 'undefined' && matchMedia('(max-width: 1023px)').matches);

  const variant: Variant | undefined = useMemo(() => {
    if (!product) return undefined;
    return product.variants.find((v) => v.key === String(variantIndex)) ?? (product.variants.length === 1 ? product.variants[0] : undefined);
  }, [product, variantIndex]);
  const ships = !!variant?.ships;
  const kind = product?.kind ?? course?.kind;
  // Recorded courses are shared on Google Drive; books and live batches are not.
  const drive = kind === 'video';
  const errors = validate(values, ships, drive);
  const busy = stage === 'creating' || stage === 'paying' || stage === 'verifying';

  useEffect(() => {
    const mq = matchMedia('(max-width: 1023px)');
    const on = () => setMobile(mq.matches);
    mq.addEventListener('change', on);
    return () => mq.removeEventListener('change', on);
  }, []);

  const fetchProduct = useCallback(() => {
    setLoading(true); setLoadErr(null);
    loadProducts()
      // A live batch added after the list was cached: ask the server once more.
      .then((list) => (list.some((x) => x.slug === slug) ? list : loadProducts(true)))
      .then((list) => {
        const p = list.find((x) => x.slug === slug) ?? null;
        setProduct(p);
        if (!p) setLoadErr('This course is not open for online payment yet. Please call or WhatsApp us to enrol.');
      })
      .catch((e: unknown) => setLoadErr(e instanceof Error ? e.message : 'Could not load the price.'))
      .finally(() => setLoading(false));
  }, [slug]);

  // Load prices when the sheet opens; start fresh after a finished payment.
  useEffect(() => {
    if (!open) return;
    if (stage === 'done') { setStage('form'); setDone(null); setNote(null); setSubmitted(false); }
    if (!product || product.slug !== slug) fetchProduct();
  }, [open, slug]);

  // A different course, mode or account means a different server order.
  useEffect(() => { created.current = null; }, [slug, variantIndex, auth.user?.id]);

  // Prefill from the account: the profile wins over what this browser saved last time.
  useEffect(() => {
    const u = auth.user;
    if (!u) return;
    const a = u.address;
    setValues((v) => ({
      name: u.name || v.name,
      phone: u.phone || v.phone,
      driveEmail: u.driveEmail || u.email,
      line1: a?.line1 || v.line1,
      line2: a?.line2 || v.line2,
      city: a?.city || v.city,
      state: a?.state || v.state,
      pincode: a?.pincode || v.pincode,
    }));
  }, [auth.user?.id]); // eslint-disable-line react-hooks/exhaustive-deps

  const close = useCallback(() => { if (stage !== 'verifying' && stage !== 'creating') onClose(); }, [stage, onClose]);

  // Scroll lock, initial focus, focus return.
  useEffect(() => {
    if (!open) return;
    const prev = document.activeElement as HTMLElement | null;
    const html = document.documentElement;
    const gap = window.innerWidth - html.clientWidth;
    const keep = { overflow: html.style.overflow, pad: html.style.paddingRight };
    html.style.overflow = 'hidden';
    if (gap > 0) html.style.paddingRight = `${gap}px`;
    // On phones focus the sheet itself so the keyboard does not jump up over the summary.
    const t = window.setTimeout(() => ((matchMedia('(max-width: 1023px)').matches ? null : firstField.current) ?? panel.current)?.focus({ preventScroll: true }), 80);
    return () => {
      window.clearTimeout(t);
      html.style.overflow = keep.overflow;
      html.style.paddingRight = keep.pad;
      prev?.focus?.({ preventScroll: true });
    };
  }, [open]);

  // Esc closes; Tab stays inside the sheet. Razorpay runs in its own iframe, so its keys never reach here.
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (stage === 'paying') return;
      if (e.key === 'Escape') { e.preventDefault(); close(); return; }
      if (e.key !== 'Tab' || !panel.current) return;
      const els = [...panel.current.querySelectorAll<HTMLElement>('a[href],button:not([disabled]),input:not([disabled]),select:not([disabled]),textarea,[tabindex]:not([tabindex="-1"])')]
        .filter((el) => el.offsetParent !== null || el === document.activeElement);
      if (!els.length) return;
      const first = els[0], last = els[els.length - 1];
      const active = document.activeElement as HTMLElement | null;
      if (!panel.current.contains(active)) { e.preventDefault(); first.focus(); }
      else if (e.shiftKey && active === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && active === last) { e.preventDefault(); first.focus(); }
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open, stage, close]);

  const set = (f: Field, v: string) => {
    let x = v;
    if (f === 'phone') x = v.replace(/\D/g, '').replace(/^(91|0)(?=\d{10}$)/, '').slice(0, 10);
    if (f === 'pincode') x = v.replace(/\D/g, '').slice(0, 6);
    setValues((s) => ({ ...s, [f]: x }));
  };
  const show = (f: Field) => (submitted || touched[f]) && errors[f];

  async function pay(e: FormEvent) {
    e.preventDefault();
    if (busy || !product || !variant || !auth.user) return;
    setSubmitted(true);
    const bad = ORDER.find((f) => errors[f]);
    if (bad) {
      panel.current?.querySelector<HTMLElement>(`[name="${bad}"]`)?.focus();
      setNote({ tone: 'error', text: 'Please fix the highlighted details.' });
      return;
    }
    setNote(null);
    try { const { driveEmail: _d, ...keep } = values; localStorage.setItem(SAVE_KEY, JSON.stringify(keep)); } catch { /* ignore */ }

    const address: Address | undefined = ships
      ? { line1: values.line1.trim(), ...(values.line2.trim() ? { line2: values.line2.trim() } : {}), city: values.city.trim(), state: values.state, pincode: values.pincode }
      : undefined;
    const name = values.name.trim();
    const account = auth.user.email;
    const driveEmail = drive ? (values.driveEmail.trim().toLowerCase() || account) : undefined;
    const body: CreateOrderBody = {
      slug: product.slug,
      variant: variant.key,
      variantIndex: Number(variant.key),
      name,
      phone: values.phone,
      ...(driveEmail ? { driveEmail } : {}),
      customer: { name, phone: values.phone, email: account },
      ...(address ? { address } : {}),
    };
    const sig = JSON.stringify(body);

    setStage('creating');
    let order: CreatedOrder;
    try {
      order = created.current?.sig === sig ? created.current.order : await createOrder(body);
      created.current = { sig, order };
      await loadRazorpay();
    } catch (err) {
      setStage('form');
      // A 401 signs the student out (see lib/api.ts), which brings the sign-in step back.
      if (err instanceof ApiError && err.status === 401) { setNote({ tone: 'info', text: 'Your session ended. Sign in again above, then pay.' }); return; }
      setNote({ tone: 'error', text: err instanceof ApiError ? err.message : 'Could not open the payment window. Please check your connection and try again.' });
      return;
    }

    const R = window.Razorpay!;
    let failed: string | null = null;
    const rzp = new R({
      key: order.razorpay.keyId,
      order_id: order.razorpay.orderId,
      amount: order.razorpay.amount,
      currency: order.razorpay.currency,
      name: 'Prof. Rahul Malkan',
      description: `${order.summary.title} (${order.summary.variant})`,
      prefill: { name, email: account, contact: `+91${values.phone}` },
      notes: { order_number: order.number, course: product.slug, mode: order.summary.variant },
      theme: { color: '#0B4F5E' },
      modal: {
        escape: true,
        ondismiss: () => {
          setStage('form');
          setNote(failed
            ? { tone: 'error', text: `Payment failed: ${failed} You can try again, or use another method.` }
            : { tone: 'info', text: 'Payment not completed. Your details are saved, so you can try again when ready.' });
        },
      },
      handler: async (r) => {
        setStage('verifying');
        try {
          const v = await verifyOrder({ orderId: order.orderId, razorpay_order_id: r.razorpay_order_id, razorpay_payment_id: r.razorpay_payment_id, razorpay_signature: r.razorpay_signature });
          created.current = null;
          setDone({ number: v.order?.number ?? order.number, title: v.order?.title ?? order.summary.title, variant: v.order?.variant ?? order.summary.variant, total: v.order?.total ?? order.summary.total, email: v.order?.customer?.email ?? account, ships, drive, book: kind === 'book' });
          setStage('done');
          void auth.refresh(); // the API copies checkout details onto an empty profile
        } catch {
          created.current = null;
          setStage('form');
          setNote({ tone: 'error', text: `We could not confirm your payment yet. Please do not pay again. WhatsApp us with order ${order.number} and we will sort it out.` });
        }
      },
    });
    rzp.on('payment.failed', (r) => { failed = (r.error?.description || 'the bank declined it.').replace(/\.?$/, '.'); });
    setStage('paying');
    rzp.open();
  }

  const total = variant?.total;
  // Signed out, the sheet holds the sign-in forms, and forms cannot nest.
  const Outer = (signedIn ? 'form' : 'div') as 'form';
  const sheet = mobile
    ? { initial: { y: '100%' }, animate: { y: 0 }, exit: { y: '100%' } }
    : { initial: { opacity: 0, y: 28, scale: 0.98 }, animate: { opacity: 1, y: 0, scale: 1 }, exit: { opacity: 0, y: 18, scale: 0.98 } };

  return createPortal(
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-[100] flex items-end justify-center lg:items-center" data-lenis-prevent>
          <motion.div
            className="absolute inset-0 bg-ink/55 backdrop-blur-[2px]"
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.3 }}
            onClick={close} aria-hidden="true"
          />
          <motion.div
            ref={panel}
            role="dialog" aria-modal="true" aria-labelledby={titleId} tabIndex={-1}
            {...(reduce ? { initial: { opacity: 0 }, animate: { opacity: 1 }, exit: { opacity: 0 } } : sheet)}
            transition={{ duration: reduce ? 0.15 : 0.55, ease: EASE }}
            className="relative flex h-[calc(100dvh-10px)] w-full flex-col overflow-hidden rounded-t-[28px] bg-paper text-ink shadow-[0_40px_120px_-30px_rgba(12,12,16,.6)] outline-none lg:h-auto lg:max-h-[min(880px,calc(100dvh-48px))] lg:w-[min(1060px,calc(100vw-48px))] lg:rounded-[28px]"
          >
            {/* header */}
            <div className="flex shrink-0 items-center justify-between gap-4 border-b border-line px-5 py-4 lg:px-8">
              <div className="flex min-w-0 items-center gap-3">
                <span className={`grid h-9 w-9 shrink-0 place-items-center rounded-full ${stage === 'done' ? 'bg-hi text-ink' : 'bg-brand text-white'}`}>{stage === 'done' ? <CheckIcon size={16} weight="bold" /> : <LockSimpleIcon size={16} weight="bold" />}</span>
                <div className="min-w-0">
                  <div className="mono text-[11px] text-ink-3">{stage === 'done' ? 'Order confirmed' : 'Secure checkout'}</div>
                  <h2 id={titleId} className="h truncate text-[19px] lg:text-[21px]">{stage === 'done' ? 'Thank you' : (product?.title ?? course?.title ?? 'Checkout')}</h2>
                </div>
              </div>
              <button type="button" onClick={close} disabled={stage === 'verifying' || stage === 'creating'} aria-label="Close checkout"
                className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-ink/[.06] transition-colors hover:bg-ink hover:text-white disabled:opacity-40">
                <XIcon size={18} weight="bold" />
              </button>
            </div>

            {stage === 'done' && done ? <Success d={done} onDone={onClose} onAccount={() => { onClose(); navigate('/account'); }} /> : (
              <Outer onSubmit={signedIn ? pay : undefined} noValidate={signedIn || undefined} className="flex min-h-0 flex-1 flex-col overflow-y-auto overscroll-contain lg:grid lg:grid-cols-[1.25fr_1fr] lg:overflow-hidden" data-lenis-prevent>
                {/* details */}
                <div className="order-2 flex flex-col gap-7 px-5 pb-8 pt-6 lg:col-start-1 lg:row-start-1 lg:overflow-y-auto lg:overscroll-contain lg:px-8 lg:pb-10 lg:pt-8" data-lenis-prevent>
                  {!signedIn ? (
                    <div className="flex flex-col gap-4">
                      <div className="flex items-center gap-3"><StepNo n={1} /><span className="mono text-[11.5px] text-ink-3">Step 1 of {ships ? 3 : 2}</span></div>
                      <SignIn compact autoFocus={!mobile} />
                    </div>
                  ) : (
                  <>
                  <fieldset className="flex flex-col gap-4" disabled={busy}>
                    <legend className="mb-4 flex items-center gap-3"><StepNo n={1} /><span className="h text-[22px]">Your details</span></legend>
                    <div className="flex items-center gap-3 rounded-[14px] bg-card px-4 py-3 ring-1 ring-line">
                      <UserCircleIcon size={22} weight="duotone" className="shrink-0 text-brand" />
                      <div className="min-w-0 flex-1 text-[14.5px] leading-snug">
                        <div className="text-[12.5px] font-bold text-ink-3">Signed in as</div>
                        <div className="truncate font-semibold text-ink" title={auth.user!.email}>{auth.user!.email}</div>
                      </div>
                      <button type="button" onClick={() => { created.current = null; setNote(null); auth.signOut(); }}
                        className="min-h-11 shrink-0 text-[13.5px] font-semibold text-ink-2 underline underline-offset-4 hover:text-ink">Not you? Sign out</button>
                    </div>
                    <Input f="name" label="Full name" autoComplete="name" values={values} set={set} err={show('name')} onBlur={() => setTouched((t) => ({ ...t, name: true }))} inputRef={firstField} />
                    <Input f="phone" label="Mobile number" type="tel" inputMode="numeric" autoComplete="tel-national" prefix="+91" placeholder="98765 43210" hint="For delivery and order updates on WhatsApp." values={values} set={set} err={show('phone')} onBlur={() => setTouched((t) => ({ ...t, phone: true }))} />
                    {drive && (
                      <Input f="driveEmail" label="Google account for Drive access" optional type="email" inputMode="email" autoComplete="off"
                        hint="We share the lectures with this Google account. Keep your sign-in email if it is a Gmail or Google account."
                        icon={<GoogleDriveLogoIcon size={18} weight="bold" />}
                        values={values} set={set} err={show('driveEmail')} onBlur={() => setTouched((t) => ({ ...t, driveEmail: true }))} />
                    )}
                  </fieldset>

                  <AnimatePresence initial={false}>
                    {ships && (
                      <motion.fieldset key="addr" className="flex flex-col gap-4" disabled={busy}
                        initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} transition={{ duration: 0.4, ease: EASE }}>
                        <legend className="mb-1 flex items-center gap-3"><StepNo n={2} /><span className="h text-[22px]">Delivery address</span></legend>
                        <p className="-mt-1 mb-1 text-[14.5px] leading-relaxed text-ink-2">{kind === 'book' ? 'We send this book by courier.' : 'This mode sends you printed notes by courier.'} Use an address where someone can receive a parcel. You can follow the parcel under My courses.</p>
                        <Input f="line1" label="House, flat, building and street" autoComplete="address-line1" values={values} set={set} err={show('line1')} onBlur={() => setTouched((t) => ({ ...t, line1: true }))} />
                        <Input f="line2" label="Area or landmark" optional autoComplete="address-line2" values={values} set={set} err={undefined} onBlur={() => undefined} />
                        <div className="grid gap-4 sm:grid-cols-[1fr_1fr_.8fr]">
                          <Input f="city" label="City" autoComplete="address-level2" values={values} set={set} err={show('city')} onBlur={() => setTouched((t) => ({ ...t, city: true }))} />
                          <div className="flex flex-col gap-1.5">
                            <label htmlFor="co-state" className="text-[14px] font-bold text-ink-2">State</label>
                            <select id="co-state" name="state" autoComplete="address-level1" value={values.state} onChange={(e) => set('state', e.target.value)} onBlur={() => setTouched((t) => ({ ...t, state: true }))}
                              aria-invalid={!!show('state')} aria-describedby={show('state') ? 'co-state-err' : undefined}
                              className={`${INPUT} appearance-none bg-[url("data:image/svg+xml,%3Csvg%20xmlns='http://www.w3.org/2000/svg'%20width='12'%20height='12'%20viewBox='0%200%2012%2012'%3E%3Cpath%20d='M2%204l4%204%204-4'%20fill='none'%20stroke='%2343434C'%20stroke-width='1.8'/%3E%3C/svg%3E")] bg-[length:12px] bg-[position:right_14px_center] bg-no-repeat pr-9 ${show('state') ? BAD : ''} ${values.state ? '' : 'text-ink-3'}`}>
                              <option value="">Choose</option>
                              {STATES.map((s) => <option key={s} value={s} className="text-ink">{s}</option>)}
                            </select>
                            {show('state') && <ErrText id="co-state-err">{errors.state}</ErrText>}
                          </div>
                          <Input f="pincode" label="Pincode" inputMode="numeric" autoComplete="postal-code" values={values} set={set} err={show('pincode')} onBlur={() => setTouched((t) => ({ ...t, pincode: true }))} />
                        </div>
                      </motion.fieldset>
                    )}
                  </AnimatePresence>
                  </>
                  )}
                </div>

                {/* summary + pay: one column on desktop, top and bottom of the sheet on mobile */}
                <div className="contents lg:col-start-2 lg:row-start-1 lg:flex lg:flex-col lg:gap-5 lg:overflow-y-auto lg:border-l lg:border-line lg:bg-paper-2/60 lg:p-8" data-lenis-prevent>
                  <div className="order-1 px-5 pt-5 lg:p-0">
                    <Summary loading={loading} error={loadErr} retry={fetchProduct} product={product} variant={variant} cover={course ? <CourseCover c={course} /> : null} fallbackTitle={course?.title} />
                  </div>

                  <div className={`sticky bottom-0 order-3 mt-auto flex flex-col gap-3 border-t border-line bg-paper/95 px-5 pb-[max(16px,env(safe-area-inset-bottom))] pt-4 backdrop-blur lg:static lg:border-0 lg:bg-transparent lg:p-0 lg:backdrop-blur-none ${signedIn ? '' : 'max-lg:hidden'}`}>
                    <AnimatePresence initial={false}>
                      {note && (
                        <motion.div key={note.text} role={note.tone === 'error' ? 'alert' : 'status'}
                          initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.3, ease: EASE }}
                          className={`flex items-start gap-2.5 rounded-[14px] px-3.5 py-3 text-[14px] leading-snug ${note.tone === 'error' ? 'bg-[#FDECEA] text-[#8A1C12]' : 'bg-card text-ink-2 ring-1 ring-line'}`}>
                          {note.tone === 'error' ? <WarningCircleIcon size={18} weight="fill" className="mt-px shrink-0" /> : <InfoIcon size={18} weight="fill" className="mt-px shrink-0 text-brand" />}
                          <span>{note.text}</span>
                        </motion.div>
                      )}
                    </AnimatePresence>
                    {!signedIn && !note && (
                      <p className="flex items-start gap-2 rounded-[14px] bg-card px-3.5 py-3 text-[14px] leading-snug text-ink-2 ring-1 ring-line">
                        <InfoIcon size={18} weight="fill" className="mt-px shrink-0 text-brand" />
                        <span>{kind === 'live' ? 'Sign in first. Your batch details and class links then appear under My courses.' : 'Sign in first. Your course access, PDF copies and tracking then appear under My courses.'}</span>
                      </p>
                    )}
                    <button type="submit" className="btn w-full !min-h-[58px] !text-[17px] disabled:cursor-not-allowed disabled:opacity-60" disabled={busy || !variant || !signedIn} aria-busy={busy}>
                      {stage === 'creating' ? <><SpinnerGapIcon size={20} weight="bold" className="animate-spin" /> Opening payment</>
                        : stage === 'paying' ? <><SpinnerGapIcon size={20} weight="bold" className="animate-spin" /> Waiting for payment</>
                        : stage === 'verifying' ? <><SpinnerGapIcon size={20} weight="bold" className="animate-spin" /> Confirming payment</>
                        : <><LockSimpleIcon size={18} weight="bold" /> {total ? <span className="num">Pay {rupees(total)}</span> : 'Pay'}</>}
                    </button>
                    <p className="flex items-center justify-center gap-1.5 text-center text-[13px] text-ink-3">
                      <ShieldCheckIcon size={15} weight="fill" className="shrink-0 text-brand" />
                      Secured by Razorpay. UPI, cards and netbanking.
                    </p>
                    <p className="text-center text-[12.5px] leading-relaxed text-ink-3">
                      By paying you agree to our <a className="ul text-ink-2" href="/legal/terms" target="_blank" rel="noopener">Terms</a> and <a className="ul text-ink-2" href="/legal/refunds" target="_blank" rel="noopener">Refund policy</a>.
                    </p>
                  </div>
                </div>
              </Outer>
            )}

            {stage === 'verifying' && (
              <div className="absolute inset-0 z-10 grid place-items-center bg-paper/80 backdrop-blur-sm" role="status">
                <div className="flex flex-col items-center gap-4 text-center">
                  <SpinnerGapIcon size={36} weight="bold" className="animate-spin text-brand" />
                  <div className="h text-[24px]">Confirming your payment</div>
                  <p className="max-w-[32ch] text-[15px] text-ink-2">This takes a few seconds. Please keep this window open.</p>
                </div>
              </div>
            )}
          </motion.div>
        </div>
      )}
    </AnimatePresence>,
    document.body,
  );
}

/* ---------- pieces ---------- */

const INPUT = 'h-[52px] w-full rounded-[14px] bg-card px-4 text-[16px] text-ink ring-1 ring-line-2 outline-none transition-shadow placeholder:text-ink-3/70 hover:ring-ink-3 focus:ring-2 focus:ring-brand disabled:opacity-60';
const BAD = '!ring-2 !ring-[#B42318]';

function StepNo({ n }: { n: number }) {
  return <span className="num grid h-7 w-7 shrink-0 place-items-center rounded-full bg-ink text-[13px] font-bold text-white">{n}</span>;
}

function ErrText({ id, children }: { id: string; children: ReactNode }) {
  return <p id={id} className="flex items-start gap-1.5 text-[13.5px] font-semibold leading-snug text-[#B42318]"><WarningCircleIcon size={15} weight="fill" className="mt-[2px] shrink-0" />{children}</p>;
}

function Input({ f, label, values, set, err, onBlur, hint, prefix, icon, optional, inputRef, ...rest }: {
  f: Field; label: string; values: Values; set: (f: Field, v: string) => void; err?: string | false; onBlur: () => void;
  hint?: string; prefix?: string; icon?: ReactNode; optional?: boolean; inputRef?: Ref<HTMLInputElement>;
  type?: string; inputMode?: 'numeric' | 'email' | 'text' | 'tel'; autoComplete?: string; placeholder?: string;
}) {
  const id = `co-${f}`;
  const describe = [err ? `${id}-err` : '', hint ? `${id}-hint` : ''].filter(Boolean).join(' ') || undefined;
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="text-[14px] font-bold text-ink-2">{label}{optional && <span className="font-medium text-ink-3"> (optional)</span>}</label>
      <div className="relative">
        {prefix && <span className="num pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-[16px] font-semibold text-ink-2">{prefix}</span>}
        {icon && <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-ink-3" aria-hidden="true">{icon}</span>}
        <input
          ref={inputRef} id={id} name={f} value={values[f]} onChange={(e) => set(f, e.target.value)} onBlur={onBlur}
          aria-invalid={!!err} aria-describedby={describe} required={!optional}
          className={`${INPUT} ${prefix ? 'pl-[52px]' : icon ? 'pl-11' : ''} ${err ? BAD : ''}`} {...rest}
        />
      </div>
      {err ? <ErrText id={`${id}-err`}>{err}</ErrText> : hint && <p id={`${id}-hint`} className="text-[13px] text-ink-3">{hint}</p>}
    </div>
  );
}

function Summary({ loading, error, retry, product, variant, cover, fallbackTitle }: {
  fallbackTitle?: string; loading: boolean; error: string | null; retry: () => void; product: Product | null; variant?: Variant; cover: ReactNode;
}) {
  const gst = variant ? Math.round((variant.total - variant.price) * 100) / 100 : 0;
  const rate = Math.round((product?.gstRate ?? 0.18) * 100);
  return (
    <section aria-label="Order summary" className="overflow-hidden rounded-[20px] bg-card ring-1 ring-line">
      <div className="flex items-center gap-4 p-4 lg:p-5">
        {cover && <div className="w-[92px] shrink-0 overflow-hidden rounded-[12px] lg:w-[116px]">{cover}</div>}
        <div className="min-w-0">
          <div className="mono text-[10.5px] text-ink-3">You are buying</div>
          {product || fallbackTitle ? <div className="h mt-1 text-[17px] leading-tight lg:text-[19px]">{product?.title ?? fallbackTitle}</div> : <Sk className="mt-2 h-4 w-40" />}
        </div>
      </div>
      <div className="flex flex-col gap-3 px-4 pb-4 lg:px-5 lg:pb-5">
        {error ? (
          <div role="alert" className="flex flex-col items-start gap-3 rounded-[14px] bg-[#FDECEA] p-4 text-[14px] text-[#8A1C12]">
            <span className="flex items-start gap-2"><WarningCircleIcon size={18} weight="fill" className="mt-px shrink-0" />{error}</span>
            {product === null && !/not open/.test(error) && <button type="button" onClick={retry} className="btn s ink">Try again</button>}
          </div>
        ) : loading || !variant ? (
          <div className="flex flex-col gap-3 pt-1" aria-busy="true" aria-label="Loading price">
            <Sk className="h-9 w-full rounded-full" />
            <div className="flex justify-between"><Sk className="h-4 w-28" /><Sk className="h-4 w-20" /></div>
            <div className="flex justify-between"><Sk className="h-4 w-16" /><Sk className="h-4 w-16" /></div>
            <div className="mt-2 flex justify-between border-t border-line pt-4"><Sk className="h-5 w-24" /><Sk className="h-8 w-28" /></div>
          </div>
        ) : (
          <>
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-2 rounded-full bg-ink px-3.5 py-2 text-[13.5px] font-semibold text-white">{variant.label}</span>
              <span className="tag brand">{variant.ships ? <><TruckIcon size={13} weight="bold" /> Ships to you</> : product?.kind === 'live' ? <><ChalkboardTeacherIcon size={13} weight="bold" /> Live batch</> : <><MonitorPlayIcon size={13} weight="bold" /> Digital access</>}</span>
            </div>
            <dl className="m-0 flex flex-col gap-2.5 pt-1 text-[15px]">
              <div className="flex justify-between gap-4"><dt className="text-ink-2">Price excluding GST</dt><dd className="num m-0 font-semibold">{rupees(variant.price)}</dd></div>
              <div className="flex justify-between gap-4"><dt className="text-ink-2">GST {rate}%</dt><dd className="num m-0 font-semibold">{rupees(gst)}</dd></div>
              <div className="mt-1.5 flex items-end justify-between gap-4 border-t border-line pt-4">
                <dt className="font-bold">Total payable</dt>
                <dd className="d num m-0 text-[32px] tracking-[-.02em]">{rupees(variant.total)}</dd>
              </div>
            </dl>
          </>
        )}
      </div>
    </section>
  );
}

function Sk({ className = '' }: { className?: string }) {
  return <span className={`block animate-pulse rounded-[6px] bg-ink/[.08] ${className}`} />;
}

function Success({ d, onDone, onAccount }: { d: Done; onDone: () => void; onAccount: () => void }) {
  const msg = `Hi, I just paid for ${d.title} (${d.variant}). My order number is ${d.number}.`;
  const steps = d.book
    ? ['Your receipt is in your inbox now.', 'We dispatch your book within 2 to 4 working days.', 'Follow every step of the parcel under My courses. We also email you when it moves.']
    : d.ships
    ? ['Your receipt is in your inbox now.', 'Your Drive access is set up within 2 working days, usually sooner. The links come to your email and appear under My courses.', 'Your printed notes are dispatched within 2 to 4 working days. Track the parcel under My courses.']
    : d.drive
    ? ['Your receipt is in your inbox now.', 'Your Drive access and PDF copies are set up within 2 working days, usually sooner. The links come to your email.', 'They also appear under My courses, with the validity date.']
    : ['Your receipt is in your inbox now.', 'We send your batch details by email within 2 working days. They also appear under My courses.', 'Questions at any point? WhatsApp us with your order number.'];
  return (
    <div className="flex min-h-0 flex-1 flex-col overflow-y-auto overscroll-contain" data-lenis-prevent>
      <div className="mx-auto flex w-full max-w-[640px] flex-col items-start gap-7 px-5 py-10 lg:px-8 lg:py-14">
        <motion.span initial={{ scale: 0.4, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ duration: 0.6, ease: EASE }}
          className="grid h-16 w-16 place-items-center rounded-full bg-hi text-ink"><CheckIcon size={30} weight="bold" /></motion.span>
        <div className="flex flex-col gap-4">
          <h3 className="d text-[clamp(40px,5vw,60px)]">Payment received.</h3>
          <p className="text-[18px] leading-relaxed text-ink-2">We have emailed your receipt to <b className="text-ink [overflow-wrap:anywhere]">{d.email}</b>.</p>
        </div>
        <div className="grid w-full gap-3 rounded-[20px] bg-card p-5 ring-1 ring-line sm:grid-cols-[auto_1fr] sm:items-center sm:gap-6">
          <div>
            <div className="mono text-[11px] text-ink-3">Order number</div>
            <div className="h num mt-1 text-[26px]">{d.number}</div>
          </div>
          <div className="text-[15px] text-ink-2 sm:border-l sm:border-line sm:pl-6">
            <div className="font-bold text-ink">{d.title}</div>
            <div>{d.variant}, <span className="num font-semibold text-ink">{rupees(d.total)}</span> paid</div>
          </div>
        </div>
        <div className="w-full">
          <div className="text-[15px] font-bold text-ink-3">What happens next</div>
          <ol className="mt-3 flex flex-col gap-3">
            {steps.map((s, i) => (
              <li key={s} className="flex items-start gap-3 text-[16px] leading-relaxed"><StepNo n={i + 1} /><span className="pt-0.5">{s}</span></li>
            ))}
          </ol>
        </div>
        <div className="flex w-full flex-col gap-3 sm:flex-row">
          <button type="button" className="btn flex-1" onClick={onAccount}><BooksIcon size={20} weight="bold" /> Go to My courses</button>
          <a className="btn ghost flex-1" href={`${WA}?text=${encodeURIComponent(msg)}`} target="_blank" rel="noopener"><WhatsappLogoIcon size={20} weight="fill" /> WhatsApp us</a>
        </div>
        <button type="button" onClick={onDone} className="-mt-2 min-h-11 self-center text-[14.5px] font-semibold text-ink-2 underline underline-offset-4 hover:text-ink">Close</button>
      </div>
    </div>
  );
}
