import { CheckIcon, CopyIcon, SpinnerGapIcon, WarningCircleIcon } from '@phosphor-icons/react';
import { type ReactNode, createContext, useContext, useState } from 'react';
import { ApiError } from '../../lib/api';

/** Shared bits for the admin panel: denser than the marketing site, same type and colours. */

export const INPUT = 'h-10 w-full rounded-[12px] bg-card px-3 text-[14.5px] text-ink ring-1 ring-line-2 outline-none transition-shadow placeholder:text-ink-3 hover:ring-ink-3 focus:ring-2 focus:ring-brand disabled:opacity-60';
export const SELECT = `${INPUT} appearance-none bg-[url("data:image/svg+xml,%3Csvg%20xmlns='http://www.w3.org/2000/svg'%20width='12'%20height='12'%20viewBox='0%200%2012%2012'%3E%3Cpath%20d='M2%204l4%204%204-4'%20fill='none'%20stroke='%2343434C'%20stroke-width='1.8'/%3E%3C/svg%3E")] bg-[length:11px] bg-[position:right_11px_center] bg-no-repeat pr-8 cursor-pointer`;
export const LABEL = 'text-[12.5px] font-bold text-ink-3';
export const RED = '#B42318';

/** Lets any tab send the user back to the sign-in screen when the token is rejected. */
export const AuthCtx = createContext<(msg?: string) => void>(() => undefined);

/** Turns an error into a message; a 401 signs the user out. */
export function useFail() {
  const logout = useContext(AuthCtx);
  return (e: unknown) => {
    if (e instanceof ApiError && e.status === 401) { logout('Your session ended. Please sign in again.'); return 'Signed out.'; }
    return e instanceof Error ? e.message : 'Something went wrong.';
  };
}

export function Spin({ size = 16, className = '' }: { size?: number; className?: string }) {
  return <SpinnerGapIcon size={size} weight="bold" className={`animate-spin ${className}`} aria-hidden="true" />;
}

export function ErrorBox({ text, retry }: { text: string; retry?: () => void }) {
  return (
    <div role="alert" className="flex flex-wrap items-center justify-between gap-3 rounded-[16px] bg-[#FDECEA] px-4 py-3 text-[14.5px] text-[#8A1C12]">
      <span className="flex items-center gap-2"><WarningCircleIcon size={18} weight="fill" className="shrink-0" />{text}</span>
      {retry && <button type="button" onClick={retry} className="btn disabled:cursor-not-allowed disabled:opacity-45 s ink !min-h-9 !px-4 !text-[13.5px]">Try again</button>}
    </div>
  );
}

export function Empty({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <div className="flex flex-col items-center gap-2 rounded-[20px] border border-dashed border-line-2 px-6 py-12 text-center">
      <div className="h text-[20px]">{title}</div>
      {children && <div className="max-w-[44ch] text-[14.5px] text-ink-2">{children}</div>}
    </div>
  );
}

export function Sk({ className = '' }: { className?: string }) {
  return <span className={`block animate-pulse rounded-[6px] bg-ink/[.08] ${className}`} />;
}

export function Toggle({ on, onChange, label, disabled }: { on: boolean; onChange: (v: boolean) => void; label: string; disabled?: boolean }) {
  return (
    <button type="button" role="switch" aria-checked={on} aria-label={label} disabled={disabled} onClick={() => onChange(!on)}
      className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors disabled:opacity-50 ${on ? 'bg-brand' : 'bg-ink/20'}`}>
      <span className={`absolute left-0.5 h-5 w-5 rounded-full bg-white shadow transition-transform duration-300 [transition-timing-function:var(--ease-out-expo)] ${on ? 'translate-x-5' : ''}`} />
    </button>
  );
}

export function CopyBtn({ value, label }: { value: string; label: string }) {
  const [ok, setOk] = useState(false);
  return (
    <button type="button" aria-label={`Copy ${label}`} title={`Copy ${label}`}
      onClick={async () => {
        try { await navigator.clipboard.writeText(value); } catch {
          const t = document.createElement('textarea'); t.value = value; document.body.appendChild(t); t.select(); document.execCommand('copy'); t.remove();
        }
        setOk(true); setTimeout(() => setOk(false), 1400);
      }}
      className={`grid h-7 w-7 shrink-0 place-items-center rounded-full transition-colors ${ok ? 'bg-brand text-white' : 'text-ink-3 hover:bg-ink/[.07] hover:text-ink'}`}>
      {ok ? <CheckIcon size={13} weight="bold" /> : <CopyIcon size={14} weight="bold" />}
    </button>
  );
}

export function SaveState({ state }: { state: 'idle' | 'saving' | 'saved' | 'error' }) {
  if (state === 'idle') return null;
  return (
    <span className={`inline-flex items-center gap-1 text-[12.5px] font-semibold ${state === 'error' ? 'text-[#B42318]' : 'text-ink-3'}`} role="status">
      {state === 'saving' ? <><Spin size={13} /> Saving</> : state === 'saved' ? <><CheckIcon size={13} weight="bold" className="text-brand" /> Saved</> : <><WarningCircleIcon size={13} weight="fill" /> Not saved</>}
    </span>
  );
}

export const when = (iso?: string) => {
  if (!iso) return '';
  const d = new Date(iso);
  return Number.isNaN(d.getTime()) ? '' : d.toLocaleString('en-IN', { day: 'numeric', month: 'short', year: 'numeric', hour: 'numeric', minute: '2-digit' });
};
