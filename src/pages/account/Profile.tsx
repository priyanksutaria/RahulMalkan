import { CheckIcon, SignOutIcon, SpinnerGapIcon, WarningCircleIcon } from '@phosphor-icons/react';
import { type FormEvent, useEffect, useState } from 'react';
import { STATES } from '../../components/Checkout';
import { CONTACT } from '../../data/catalog';
import { type Address, type User, patchMe } from '../../lib/api';
import { useAuth } from '../../lib/auth';
import { BAD, INPUT } from './shared';

type F = 'name' | 'phone' | 'driveEmail' | 'line1' | 'line2' | 'city' | 'state' | 'pincode';
type V = Record<F, string>;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

const fromUser = (u: User): V => ({
  name: u.name ?? '', phone: u.phone ?? '', driveEmail: u.driveEmail ?? '',
  line1: u.address?.line1 ?? '', line2: u.address?.line2 ?? '', city: u.address?.city ?? '', state: u.address?.state ?? '', pincode: u.address?.pincode ?? '',
});

function check(v: V): Partial<Record<F, string>> {
  const e: Partial<Record<F, string>> = {};
  if (v.name.trim() && v.name.trim().length < 2) e.name = 'Enter your full name.';
  if (v.phone && !/^[6-9]\d{9}$/.test(v.phone)) e.phone = 'Enter a 10-digit mobile number.';
  if (v.driveEmail.trim() && !EMAIL_RE.test(v.driveEmail.trim())) e.driveEmail = 'Enter a valid email, or leave it empty to use your sign-in email.';
  const anyAddr = [v.line1, v.line2, v.city, v.state, v.pincode].some((x) => x.trim());
  if (anyAddr) {
    if (v.line1.trim().length < 5) e.line1 = 'Enter your house or flat number and street.';
    if (v.city.trim().length < 2) e.city = 'Enter your city.';
    if (!v.state) e.state = 'Choose your state.';
    if (!/^[1-9]\d{5}$/.test(v.pincode)) e.pincode = 'Enter 6 digits.';
  }
  return e;
}

export default function Profile({ user }: { user: User }) {
  const auth = useAuth();
  const [v, setV] = useState<V>(() => fromUser(user));
  const [tried, setTried] = useState(false);
  const [state, setState] = useState<'idle' | 'saving' | 'saved' | 'error'>('idle');
  const [err, setErr] = useState<string | null>(null);
  const base = fromUser(user);
  const dirty = (Object.keys(base) as F[]).some((k) => base[k] !== v[k]);
  const errors = check(v);

  useEffect(() => { if (!dirty) setV(fromUser(user)); }, [user]); // eslint-disable-line react-hooks/exhaustive-deps

  const set = (f: F, x: string) => {
    let val = x;
    if (f === 'phone') val = x.replace(/\D/g, '').replace(/^(91|0)(?=\d{10}$)/, '').slice(0, 10);
    if (f === 'pincode') val = x.replace(/\D/g, '').slice(0, 6);
    setV((s) => ({ ...s, [f]: val }));
    if (state !== 'idle' && state !== 'saving') setState('idle');
  };

  async function save(e: FormEvent) {
    e.preventDefault();
    setTried(true);
    const bad = (Object.keys(errors) as F[])[0];
    if (bad) { document.getElementById(`pf-${bad}`)?.focus(); return; }
    setState('saving'); setErr(null);
    const anyAddr = [v.line1, v.city, v.state, v.pincode].some((x) => x.trim());
    const address: Address | null = anyAddr
      ? { line1: v.line1.trim(), line2: v.line2.trim(), city: v.city.trim(), state: v.state, pincode: v.pincode }
      : null;
    try {
      const u = await patchMe({ name: v.name.trim(), phone: v.phone, driveEmail: v.driveEmail.trim().toLowerCase(), address });
      auth.update(u);
      setV(fromUser(u));
      setTried(false);
      setState('saved');
    } catch (e2) {
      setState('error');
      setErr(e2 instanceof Error ? e2.message : 'Could not save. Please try again.');
    }
  }

  const show = (f: F) => (tried ? errors[f] : undefined);
  const field = (f: F, label: string, extra: { type?: string; inputMode?: 'numeric' | 'email' | 'text'; autoComplete?: string; hint?: string; optional?: boolean; prefix?: string; placeholder?: string } = {}) => {
    const id = `pf-${f}`;
    const e = show(f);
    const hint = extra.hint;
    return (
      <div className="flex flex-col gap-1.5">
        <label htmlFor={id} className="text-[14px] font-bold text-ink-2">{label}{extra.optional && <span className="font-medium text-ink-3"> (optional)</span>}</label>
        <div className="relative">
          {extra.prefix && <span className="num pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-[16px] font-semibold text-ink-2">{extra.prefix}</span>}
          <input id={id} name={f} value={v[f]} onChange={(x) => set(f, x.target.value)} type={extra.type ?? 'text'} inputMode={extra.inputMode} autoComplete={extra.autoComplete} placeholder={extra.placeholder}
            aria-invalid={!!e} aria-describedby={e ? `${id}-err` : hint ? `${id}-hint` : undefined}
            className={`${INPUT} ${extra.prefix ? 'pl-[52px]' : ''} ${e ? BAD : ''}`} />
        </div>
        {e ? <p id={`${id}-err`} className="flex items-start gap-1.5 text-[13.5px] font-semibold text-[#B42318]"><WarningCircleIcon size={15} weight="fill" className="mt-[2px] shrink-0" />{e}</p>
          : hint && <p id={`${id}-hint`} className="text-[13px] leading-snug text-ink-3">{hint}</p>}
      </div>
    );
  };

  return (
    <div className="grid gap-8 lg:grid-cols-[1fr_320px] lg:items-start">
      <form onSubmit={save} noValidate className="flex flex-col gap-8 rounded-[20px] bg-card p-5 ring-1 ring-line sm:p-7">
        <fieldset className="flex flex-col gap-4" disabled={state === 'saving'}>
          <legend className="h mb-4 text-[22px]">Your details</legend>
          <div className="flex flex-col gap-1.5">
            <span className="text-[14px] font-bold text-ink-2" id="pf-email-l">Sign-in email</span>
            <div aria-labelledby="pf-email-l" className="flex min-h-[52px] items-center rounded-[14px] bg-paper px-4 text-[16px] font-semibold text-ink-2 [overflow-wrap:anywhere]">{user.email}</div>
            <p className="text-[13px] text-ink-3">Receipts and access emails go here. To change it, <a className="ul text-ink-2" href={`mailto:${CONTACT.email}`}>email us</a>.</p>
          </div>
          {field('name', 'Full name', { autoComplete: 'name' })}
          <div className="grid gap-4 sm:grid-cols-2">
            {field('phone', 'Mobile number', { type: 'tel', inputMode: 'numeric', autoComplete: 'tel-national', prefix: '+91' })}
            {field('driveEmail', 'Google account for Drive access', { type: 'email', inputMode: 'email', autoComplete: 'off', optional: true, placeholder: 'Same as sign-in email', hint: 'Lectures are shared with this Google account. Leave empty to use your sign-in email.' })}
          </div>
        </fieldset>

        <fieldset className="flex flex-col gap-4" disabled={state === 'saving'}>
          <legend className="h mb-1 text-[22px]">Delivery address</legend>
          <p className="-mt-1 mb-1 text-[14.5px] leading-relaxed text-ink-2">Used for printed notes and books, and filled in for you at checkout.</p>
          {field('line1', 'House, flat, building and street', { autoComplete: 'address-line1' })}
          {field('line2', 'Area or landmark', { autoComplete: 'address-line2', optional: true })}
          <div className="grid gap-4 sm:grid-cols-[1fr_1fr_.8fr]">
            {field('city', 'City', { autoComplete: 'address-level2' })}
            <div className="flex flex-col gap-1.5">
              <label htmlFor="pf-state" className="text-[14px] font-bold text-ink-2">State</label>
              <select id="pf-state" name="state" autoComplete="address-level1" value={v.state} onChange={(x) => set('state', x.target.value)}
                aria-invalid={!!show('state')} aria-describedby={show('state') ? 'pf-state-err' : undefined}
                className={`${INPUT} appearance-none bg-[url("data:image/svg+xml,%3Csvg%20xmlns='http://www.w3.org/2000/svg'%20width='12'%20height='12'%20viewBox='0%200%2012%2012'%3E%3Cpath%20d='M2%204l4%204%204-4'%20fill='none'%20stroke='%2343434C'%20stroke-width='1.8'/%3E%3C/svg%3E")] bg-[length:12px] bg-[position:right_14px_center] bg-no-repeat pr-9 ${show('state') ? BAD : ''} ${v.state ? '' : 'text-ink-3'}`}>
                <option value="">Choose</option>
                {STATES.map((s) => <option key={s} value={s} className="text-ink">{s}</option>)}
              </select>
              {show('state') && <p id="pf-state-err" className="flex items-start gap-1.5 text-[13.5px] font-semibold text-[#B42318]"><WarningCircleIcon size={15} weight="fill" className="mt-[2px] shrink-0" />{errors.state}</p>}
            </div>
            {field('pincode', 'Pincode', { inputMode: 'numeric', autoComplete: 'postal-code' })}
          </div>
        </fieldset>

        <div className="flex flex-wrap items-center gap-4 border-t border-line pt-6">
          <button type="submit" className="btn disabled:cursor-not-allowed disabled:opacity-50" disabled={!dirty || state === 'saving'} aria-busy={state === 'saving'}>
            {state === 'saving' ? <><SpinnerGapIcon size={18} weight="bold" className="animate-spin" /> Saving</> : 'Save changes'}
          </button>
          {dirty && state !== 'saving' && <button type="button" onClick={() => { setV(fromUser(user)); setTried(false); setErr(null); setState('idle'); }} className="min-h-11 text-[14.5px] font-semibold text-ink-2 underline underline-offset-4 hover:text-ink">Discard</button>}
          <span role="status" className="text-[14.5px] font-semibold">
            {state === 'saved' && !dirty && <span className="inline-flex items-center gap-1.5 text-brand"><CheckIcon size={16} weight="bold" /> Saved</span>}
          </span>
        </div>
        {err && <p role="alert" className="-mt-4 flex items-start gap-2 rounded-[14px] bg-[#FDECEA] px-4 py-3 text-[14.5px] text-[#8A1C12]"><WarningCircleIcon size={18} weight="fill" className="mt-px shrink-0" />{err}</p>}
      </form>

      <aside className="flex flex-col gap-4 rounded-[20px] bg-paper-2 p-6">
        <h3 className="h text-[20px]">Signed in on this device</h3>
        <p className="text-[14.5px] leading-relaxed text-ink-2">You stay signed in for 30 days. On a shared computer, sign out when you are done.</p>
        <button type="button" onClick={() => auth.signOut()} className="btn s ink self-start"><SignOutIcon size={17} weight="bold" /> Sign out</button>
      </aside>
    </div>
  );
}
