import { type ReactNode, createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { ApiError, STUDENT_EXPIRED_EVENT, type User, getMe, studentToken } from './api';

/**
 * Student sign-in state. The token lives in localStorage (30 days, set by the API);
 * a copy of the profile is cached next to it so the nav can greet the student
 * before /api/me answers. The server stays the source of truth: /api/me is
 * refreshed on every load and a 401 anywhere signs the student out.
 */

const USER_KEY = 'rm-student-user';

export type AuthStatus = 'loading' | 'in' | 'out';
type Ctx = {
  status: AuthStatus;
  user: User | null;
  /** Set when /api/me failed for a reason other than a rejected token (offline, server down). */
  error: string | null;
  /** Why the student was signed out without asking, e.g. an expired session. Cleared on sign-in. */
  notice: string | null;
  signIn: (token: string, user: User) => void;
  signOut: (notice?: string) => void;
  refresh: () => Promise<void>;
  /** Replace the cached profile after a successful PATCH /api/me. */
  update: (user: User) => void;
};

const AuthCtx = createContext<Ctx | null>(null);

function readUser(): User | null {
  try {
    const raw = localStorage.getItem(USER_KEY);
    return raw ? (JSON.parse(raw) as User) : null;
  } catch { return null; }
}
function writeUser(u: User | null) {
  try { u ? localStorage.setItem(USER_KEY, JSON.stringify(u)) : localStorage.removeItem(USER_KEY); } catch { /* private mode */ }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(() => (studentToken.get() ? readUser() : null));
  const [status, setStatus] = useState<AuthStatus>(() => (!studentToken.get() ? 'out' : readUser() ? 'in' : 'loading'));
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const seq = useRef(0);

  const dropLocal = useCallback((why?: string) => {
    studentToken.clear();
    writeUser(null);
    setUser(null);
    setStatus('out');
    setError(null);
    setNotice(why ?? null);
  }, []);

  const refresh = useCallback(async () => {
    if (!studentToken.get()) { setStatus('out'); setUser(null); return; }
    const id = ++seq.current;
    setError(null);
    try {
      const u = await getMe();
      if (id !== seq.current) return;
      writeUser(u); setUser(u); setStatus('in');
    } catch (e) {
      if (id !== seq.current) return;
      if (e instanceof ApiError && (e.status === 401 || e.status === 403)) { dropLocal('Your session ended. Please sign in again.'); return; }
      // Keep the cached profile if we have one: being offline is not a reason to sign out.
      setError(e instanceof Error ? e.message : 'Could not load your account.');
      setStatus(readUser() ? 'in' : 'loading');
    }
  }, [dropLocal]);

  useEffect(() => { void refresh(); }, [refresh]);

  // Any student request that comes back 401 clears the token and fires this event.
  useEffect(() => {
    const on = () => dropLocal('Your session ended. Please sign in again.');
    window.addEventListener(STUDENT_EXPIRED_EVENT, on);
    return () => window.removeEventListener(STUDENT_EXPIRED_EVENT, on);
  }, [dropLocal]);

  // Signing in or out in another tab follows here.
  useEffect(() => {
    const on = (e: StorageEvent) => {
      if (e.key !== 'rm-student-token' && e.key !== USER_KEY) return;
      if (!studentToken.get()) { setUser(null); setStatus('out'); return; }
      const u = readUser();
      if (u) { setUser(u); setStatus('in'); }
    };
    window.addEventListener('storage', on);
    return () => window.removeEventListener('storage', on);
  }, []);

  const signIn = useCallback((token: string, u: User) => {
    seq.current++;
    studentToken.set(token);
    writeUser(u);
    setUser(u); setStatus('in'); setError(null); setNotice(null);
  }, []);

  const signOut = useCallback((why?: string) => { seq.current++; dropLocal(why); }, [dropLocal]);
  const update = useCallback((u: User) => { writeUser(u); setUser(u); }, []);

  const value = useMemo<Ctx>(() => ({ status, user, error, notice, signIn, signOut, refresh, update }), [status, user, error, notice, signIn, signOut, refresh, update]);
  return <AuthCtx.Provider value={value}>{children}</AuthCtx.Provider>;
}

export function useAuth() {
  const c = useContext(AuthCtx);
  if (!c) throw new Error('useAuth must be used inside <AuthProvider>');
  return c;
}

export const firstName = (u: User | null) => (u?.name?.trim().split(/\s+/)[0] || u?.email.split('@')[0] || '').slice(0, 24);
export const initial = (u: User | null) => (u?.name?.trim()[0] || u?.email[0] || '?').toUpperCase();

/** Only same-site paths are allowed as ?next= targets. */
export function safeNext(next: string | null | undefined, fallback = '/account') {
  if (!next || !next.startsWith('/') || next.startsWith('//') || next.startsWith('/\\')) return fallback;
  return next;
}
