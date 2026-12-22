import { ArrowLeftIcon, EnvelopeSimpleIcon, InfoIcon, SpinnerGapIcon, WarningCircleIcon } from '@phosphor-icons/react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { type FormEvent, useEffect, useId, useRef, useState } from 'react';
import { ApiError, type User, requestCode, verifyCode } from '../lib/api';
import { useAuth } from '../lib/auth';
import { EASE } from '../lib/motion';

/**
 * Email one-time-code sign-in: email, then a 6-digit code. No passwords.
 * Used on /signin and inline in the checkout sheet.
 */

const RESEND_AFTER = 45; // seconds, matches the API's per-email limit
const PENDING_KEY = 'rm-signin-pending';
const CODE_TTL = 10 * 60_000;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

type Pending = { email: string; sentAt: number };
function readPending(): Pending | null {
  try {
    const p = JSON.parse(sessionStorage.getItem(PENDING_KEY) || 'null') as Pending | null;
    return p && Date.now() - p.sentAt < CODE_TTL ? p : null;
  } catch { return null; }
}
const savePending = (p: Pending | null) => { try { p ? sessionStorage.setItem(PENDING_KEY, JSON.stringify(p)) : sessionStorage.removeItem(PENDING_KEY); } catch { /* ignore */ } };

const INPUT = 'h-[54px] w-full rounded-[14px] bg-card px-4 text-[16px] text-ink ring-1 ring-line-2 outline-none transition-shadow placeholder:text-ink-3 hover:ring-ink-3 focus:ring-2 focus:ring-brand disabled:opacity-60';

export default function SignIn({ onDone, compact = false, autoFocus = true }: { onDone?: (u: User) => void; compact?: boolean; autoFocus?: boolean }) {
  const auth = useAuth();
  const reduce = useReducedMotion();
  const ids = useId();
  const pending = useRef(readPending()).current;
  const [step, setStep] = useState<'email' | 'code'>(pending ? 'code' : 'email');
  const [email, setEmail] = useState(pending?.email ?? '');
  const [sentAt, setSentAt] = useState(pending?.sentAt ?? 0);
  const [code, setCode] = useState('');
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);
  const [now, setNow] = useState(Date.now());
  const emailRef = useRef<HTMLInputElement>(null);
  const codeRef = useRef<HTMLInputElement>(null);

  const wait = Math.max(0, RESEND_AFTER - Math.floor((now - sentAt) / 1000));
  useEffect(() => {
    if (step !== 'code' || wait <= 0) return;
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, [step, wait > 0]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (!autoFocus) return;
    const t = setTimeout(() => (step === 'code' ? codeRef.current : emailRef.current)?.focus({ preventScroll: true }), 60);
    return () => clearTimeout(t);
  }, [step, autoFocus]);

  async function send(e?: FormEvent) {
    e?.preventDefault();
    if (busy) return;
    const clean = email.trim().toLowerCase();
    if (!EMAIL_RE.test(clean)) { setErr('Enter a valid email address, like name@gmail.com.'); emailRef.current?.focus(); return; }
    setBusy(true); setErr(null); setInfo(null);
    try {
      await requestCode(clean);
      const at = Date.now();
      setEmail(clean); setSentAt(at); setNow(at); setCode('');
      savePending({ email: clean, sentAt: at });
      if (step === 'code') setInfo('We sent a new code. Use the latest one.');
      setStep('code');
    } catch (e2) {
      // 429 carries retryAfter: line the resend timer up with the server's limit.
      const ra = e2 instanceof ApiError ? e2.data?.retryAfter : undefined;
      if (step === 'code' && typeof ra === 'number' && ra > 0) { const at = Date.now() - (RESEND_AFTER - ra) * 1000; setSentAt(at); setNow(Date.now()); }
      setErr(e2 instanceof Error ? e2.message : 'Could not send the code. Please try again.');
    } finally { setBusy(false); }
  }

  async function check(value: string) {
    if (busy || value.length !== 6) return;
    setBusy(true); setErr(null); setInfo(null);
    try {
      const r = await verifyCode(email, value);
      savePending(null);
      auth.signIn(r.token, r.user);
      onDone?.(r.user);
    } catch (e2) {
      setCode('');
      // 410: expired or too many wrong tries; the server says which.
      if (e2 instanceof ApiError && e2.status === 410) setErr(`${e2.message.replace(/\.?$/, '.')} Use Resend code below.`);
      else if (e2 instanceof ApiError && e2.status === 400 && typeof e2.data?.attemptsLeft === 'number') {
        const left = e2.data.attemptsLeft;
        setErr(left > 0 ? `That code is not right. ${left} ${left === 1 ? 'try' : 'tries'} left.` : 'Too many wrong tries. Use Resend code below for a new one.');
      } else setErr(e2 instanceof Error ? e2.message : 'Could not check the code. Please try again.');
      setBusy(false);
      setTimeout(() => codeRef.current?.focus(), 30);
      return;
    }
    setBusy(false);
  }

  const onCode = (v: string) => {
    const digits = v.replace(/\D/g, '').slice(0, 6);
    setCode(digits);
    if (err) setErr(null);
    if (digits.length === 6) void check(digits);
  };

  const anim = reduce ? { initial: false as const } : { initial: { opacity: 0, x: 16 }, animate: { opacity: 1, x: 0 }, exit: { opacity: 0, x: -16 } };
  const titleCls = compact ? 'h text-[22px]' : 'd text-[clamp(34px,4vw,44px)]';

  return (
    <div className="flex flex-col gap-5">
      {auth.notice && step === 'email' && (
        <p role="status" className="flex items-start gap-2 rounded-[14px] bg-paper-2 px-3.5 py-3 text-[14.5px] leading-snug text-ink-2">
          <InfoIcon size={18} weight="fill" className="mt-px shrink-0 text-brand" />{auth.notice}
        </p>
      )}
      <AnimatePresence mode="wait" initial={false}>
        {step === 'email' ? (
          <motion.form key="email" onSubmit={send} noValidate className="flex flex-col gap-5" {...anim} transition={{ duration: 0.35, ease: EASE }}>
            <div className="flex flex-col gap-2">
              <h2 className={titleCls}>{compact ? 'Sign in to continue' : 'Sign in with your email'}</h2>
              <p className="text-[15.5px] leading-relaxed text-ink-2">We email you a 6-digit code. No password to remember. {compact ? 'Your courses and order tracking then live under My courses.' : 'New here? The same step creates your account.'}</p>
            </div>
            <div className="flex flex-col gap-1.5">
              <label htmlFor={`${ids}-email`} className="text-[14px] font-bold text-ink-2">Email</label>
              <input
                ref={emailRef} id={`${ids}-email`} type="email" inputMode="email" autoComplete="email" autoCapitalize="none" spellCheck={false}
                value={email} onChange={(e) => { setEmail(e.target.value); if (err) setErr(null); }} disabled={busy}
                aria-invalid={!!err} aria-describedby={err ? `${ids}-err` : `${ids}-hint`} placeholder="name@gmail.com"
                className={`${INPUT} ${err ? '!ring-2 !ring-[#B42318]' : ''}`}
              />
              {err ? <Err id={`${ids}-err`}>{err}</Err> : <p id={`${ids}-hint`} className="text-[13px] text-ink-3">Use the email you want your receipts and course access sent to.</p>}
            </div>
            <button type="submit" className="btn w-full disabled:cursor-not-allowed disabled:opacity-60" disabled={busy} aria-busy={busy}>
              {busy ? <><SpinnerGapIcon size={18} weight="bold" className="animate-spin" /> Sending code</> : <><EnvelopeSimpleIcon size={18} weight="bold" /> Email me a code</>}
            </button>
          </motion.form>
        ) : (
          <motion.form key="code" onSubmit={(e) => { e.preventDefault(); void check(code); }} noValidate className="flex flex-col gap-5" {...anim} transition={{ duration: 0.35, ease: EASE }}>
            <div className="flex flex-col gap-2">
              <h2 className={titleCls}>Check your inbox</h2>
              <p className="text-[15.5px] leading-relaxed text-ink-2">
                We sent a 6-digit code to <b className="text-ink [overflow-wrap:anywhere]">{email}</b>. It works for 10 minutes. Not there? Look in spam or promotions.
              </p>
            </div>
            <div className="flex flex-col gap-1.5">
              <label htmlFor={`${ids}-code`} className="text-[14px] font-bold text-ink-2">6-digit code</label>
              <CodeInput id={`${ids}-code`} inputRef={codeRef} value={code} onChange={onCode} disabled={busy} invalid={!!err} describedBy={err ? `${ids}-cerr` : info ? `${ids}-info` : undefined} />
              {err && <Err id={`${ids}-cerr`}>{err}</Err>}
              {!err && info && <p id={`${ids}-info`} role="status" className="text-[13.5px] font-semibold text-brand">{info}</p>}
            </div>
            <button type="submit" className="btn w-full disabled:cursor-not-allowed disabled:opacity-60" disabled={busy || code.length !== 6} aria-busy={busy}>
              {busy ? <><SpinnerGapIcon size={18} weight="bold" className="animate-spin" /> Checking</> : 'Sign in'}
            </button>
            <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 text-[14.5px]">
              <button type="button" onClick={() => { setStep('email'); setErr(null); setInfo(null); setCode(''); savePending(null); }} disabled={busy}
                className="inline-flex min-h-11 items-center gap-1.5 font-semibold text-ink-2 hover:text-ink disabled:opacity-50">
                <ArrowLeftIcon size={15} weight="bold" /> Use another email
              </button>
              <button type="button" onClick={() => void send()} disabled={busy || wait > 0}
                className="num min-h-11 font-bold text-brand underline-offset-4 hover:underline disabled:cursor-default disabled:font-semibold disabled:text-ink-3 disabled:no-underline">
                {wait > 0 ? `Resend code in 0:${String(wait).padStart(2, '0')}` : 'Resend code'}
              </button>
            </div>
          </motion.form>
        )}
      </AnimatePresence>
    </div>
  );
}

function Err({ id, children }: { id: string; children: string }) {
  return <p id={id} role="alert" className="flex items-start gap-1.5 text-[13.5px] font-semibold leading-snug text-[#B42318]"><WarningCircleIcon size={15} weight="fill" className="mt-[2px] shrink-0" />{children}</p>;
}

/**
 * One real input (so paste, SMS/email autofill and screen readers all work) drawn as six boxes.
 * The input sits on top of the boxes, transparent; the boxes mirror its value.
 */
function CodeInput({ id, value, onChange, disabled, invalid, describedBy, inputRef }: {
  id: string; value: string; onChange: (v: string) => void; disabled?: boolean; invalid?: boolean; describedBy?: string;
  inputRef: React.RefObject<HTMLInputElement>;
}) {
  const [focused, setFocused] = useState(false);
  const active = Math.min(value.length, 5);
  return (
    <div className="relative">
      <div className="grid grid-cols-6 gap-2 sm:gap-2.5" aria-hidden="true">
        {Array.from({ length: 6 }, (_, i) => {
          const on = focused && i === active && !disabled;
          return (
            <span key={i}
              className={`num relative grid h-[60px] place-items-center rounded-[14px] bg-card text-[26px] font-bold ring-1 transition-shadow sm:h-[64px] ${invalid ? 'ring-2 ring-[#B42318]' : on ? 'ring-2 ring-brand' : value[i] ? 'ring-ink-3' : 'ring-line-2'} ${disabled ? 'opacity-60' : ''}`}>
              {value[i] ?? ''}
              {on && !value[i] && <span className="absolute h-7 w-[2px] animate-pulse bg-brand" />}
            </span>
          );
        })}
      </div>
      <input
        ref={inputRef} id={id} name="code" value={value} disabled={disabled}
        onChange={(e) => onChange(e.target.value)}
        onPaste={(e) => { e.preventDefault(); onChange(e.clipboardData.getData('text')); }}
        onFocus={(e) => { setFocused(true); const el = e.currentTarget; requestAnimationFrame(() => el.setSelectionRange(el.value.length, el.value.length)); }}
        onBlur={() => setFocused(false)}
        type="text" inputMode="numeric" autoComplete="one-time-code" pattern="[0-9]*" maxLength={6}
        aria-invalid={invalid} aria-describedby={describedBy}
        className="absolute inset-0 h-full w-full cursor-text bg-transparent text-transparent caret-transparent !outline-none selection:bg-transparent [letter-spacing:2em]"
      />
    </div>
  );
}
