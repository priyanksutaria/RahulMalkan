import { AsteriskIcon, BooksIcon, CaretDownIcon, ListIcon, MagnifyingGlassIcon, PackageIcon, SignOutIcon, UserIcon, XIcon } from '@phosphor-icons/react';
import { AnimatePresence, motion, useMotionValueEvent, useReducedMotion, useScroll } from 'motion/react';
import { useEffect, useId, useRef, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router';
import { CONTACT, NEXT_BATCH, SOCIAL, SUPER5, super5Upcoming, ytUrl } from '../data/catalog';
import { firstName, initial, useAuth } from '../lib/auth';
import { ArrowUR, EASE } from '../lib/motion';
import { useCommandK } from './CommandK';
import RMMark from './RMMark';

const LINKS = [
  { to: '/courses', label: 'Courses' },
  { to: '/live', label: 'Live batches' },
  { to: '/free-material', label: 'Free library' },
  { to: '/about', label: 'About' },
  { to: '/contact', label: 'Contact' },
];

export function Logo({ light = false }: { light?: boolean }) {
  return (
    <Link to="/" aria-label="Rahul Malkan, home" className="group flex items-center gap-3 pl-1 no-underline">
      <RMMark tone={light ? 'petrol' : 'paper'} className="h-[36px] w-auto overflow-visible" />
      <span className="h whitespace-nowrap text-[21px] max-[380px]:hidden">Rahul Malkan</span>
    </Link>
  );
}

type StripItem = { tag: string; text: string; cta: string; href?: string; to?: string };

/**
 * The dark strip above the nav: the new batch and the Super 5 Marathon notes, looping
 * side by side. Pointing at it or tabbing into it stops the loop; with reduced motion
 * it stands still and scrolls sideways instead.
 */
function TopStrip() {
  const reduce = useReducedMotion();
  const items: StripItem[] = [
    { tag: 'New batch', text: 'CA Final FR starts 2 Jan 2027', cta: 'Watch the intro', href: ytUrl(NEXT_BATCH.video) },
    {
      tag: 'Free notes',
      text: `${SUPER5.title}, ${SUPER5.subject}${super5Upcoming() ? `, for the marathon on ${SUPER5.dates}` : ''}`,
      cta: 'Download free',
      to: '/free-material#super-5',
    },
  ];
  const cls = 'group inline-flex shrink-0 items-center gap-3 whitespace-nowrap text-white no-underline';
  const set = (copy: boolean) => (
    <span aria-hidden={copy || undefined} className="flex shrink-0 items-center gap-8 pr-8">
      {items.map((it) => {
        const inner = (
          <>
            <span className="tag hi !py-1">{it.tag}</span>
            <span>{it.text}</span>
            <span className="inline-flex items-center gap-1 font-bold text-hi group-hover:underline">{it.cta} <ArrowUR size={13} /></span>
          </>
        );
        const tab = copy ? -1 : undefined;
        return (
          <span key={it.tag} className="flex shrink-0 items-center gap-8">
            {it.to
              ? <Link to={it.to} className={cls} tabIndex={tab}>{inner}</Link>
              : <a href={it.href} target="_blank" rel="noopener" className={cls} tabIndex={tab}>{inner}</a>}
            <AsteriskIcon size={16} weight="bold" aria-hidden="true" className="shrink-0 text-hi/60" />
          </span>
        );
      })}
    </span>
  );
  return (
    <div role="region" aria-label="Announcements" className="mq-host overflow-hidden bg-ink text-[14px] font-medium">
      {reduce ? (
        <div className="no-scrollbar flex overflow-x-auto px-5 py-2.5" data-lenis-prevent>{set(false)}</div>
      ) : (
        <div className="mq py-2.5" style={{ animationDuration: '46s' }}>
          <span className="flex shrink-0">{set(false)}{set(true)}</span>
          <span aria-hidden="true" className="flex shrink-0">{set(true)}{set(true)}</span>
        </div>
      )}
    </div>
  );
}

export default function Nav() {
  const { scrollY } = useScroll();
  const [hidden, setHidden] = useState(false);
  const [menu, setMenu] = useState(false);
  const { open } = useCommandK();
  const loc = useLocation();
  const auth = useAuth();
  const navigate = useNavigate();
  const me = auth.status === 'in' ? auth.user : null;
  const signInHref = `/signin${loc.pathname !== '/' && loc.pathname !== '/signin' ? `?next=${encodeURIComponent(loc.pathname + loc.search)}` : ''}`;

  useMotionValueEvent(scrollY, 'change', (y) => {
    const prev = scrollY.getPrevious() ?? 0;
    if (y < 400 || y < prev - 2) setHidden(false);
    else if (y > prev + 2) setHidden(true);
  });
  useEffect(() => setMenu(false), [loc.pathname]);
  useEffect(() => { document.documentElement.style.overflow = menu ? 'hidden' : ''; }, [menu]);

  return (
    <>
      <TopStrip />

      <motion.header
        className="sticky top-0 z-50 px-3 pt-3 sm:px-5"
        animate={{ y: hidden && !menu ? '-130%' : '0%' }}
        transition={{ duration: 0.5, ease: EASE }}
      >
        <div className="mx-auto flex h-[64px] max-w-[1400px] items-center justify-between gap-4 rounded-full bg-card/85 pl-3 pr-2 shadow-[0_12px_30px_-18px_rgba(12,12,16,.4)] ring-1 ring-line backdrop-blur-xl">
          <Logo />
          <nav aria-label="Main" className="hidden items-center gap-1 lg:flex">
            {LINKS.map((l) => (
              <NavLink key={l.to} to={l.to} className="relative rounded-full px-4 py-2 text-[15px] font-semibold text-ink-2 no-underline transition-colors hover:text-ink">
                {({ isActive }) => (
                  <>
                    {isActive && <motion.span layoutId="nav-pill" className="absolute inset-0 rounded-full bg-ink" transition={{ duration: 0.5, ease: EASE }} />}
                    <span className={`relative ${isActive ? 'text-paper' : ''}`}>{l.label}</span>
                  </>
                )}
              </NavLink>
            ))}
          </nav>
          <div className="flex items-center gap-1.5">
            <button onClick={open} aria-label="Search courses, books and free notes" className="grid h-11 w-11 place-items-center rounded-full text-ink-2 transition-colors hover:bg-ink/5 hover:text-ink">
              <MagnifyingGlassIcon size={20} weight="bold" />
            </button>
            {me ? <AccountMenu name={firstName(me)} letter={initial(me)} onSignOut={() => { auth.signOut(); navigate('/'); }} />
              : <Link className="hidden min-h-11 items-center px-3 text-[15px] font-semibold text-ink-2 no-underline hover:text-ink md:inline-flex" to={signInHref}>Log in</Link>}
            <Link className="btn s hidden sm:inline-flex" to="/courses">Explore courses</Link>
            <button onClick={() => setMenu((m) => !m)} className="grid h-11 w-11 place-items-center rounded-full bg-ink text-paper lg:hidden" aria-label={menu ? 'Close menu' : 'Open menu'} aria-expanded={menu}>
              {menu ? <XIcon size={20} weight="bold" /> : <ListIcon size={20} weight="bold" />}
            </button>
          </div>
        </div>
      </motion.header>

      <AnimatePresence>
        {menu && (
          <motion.div
            className="fixed inset-0 z-40 flex flex-col overflow-y-auto bg-brand px-5 pb-8 pt-32 text-white lg:hidden"
            initial={{ clipPath: 'inset(0 0 100% 0)' }} animate={{ clipPath: 'inset(0 0 0% 0)' }} exit={{ clipPath: 'inset(0 0 100% 0)' }}
            transition={{ duration: 0.6, ease: [0.76, 0, 0.24, 1] }}
            data-lenis-prevent
          >
            <nav aria-label="Mobile" className="flex flex-col">
              {[{ to: '/', label: 'Home' }, ...LINKS].map((l, i) => (
                <div key={l.to} className="overflow-hidden">
                  <motion.div initial={{ y: '100%' }} animate={{ y: 0 }} transition={{ delay: 0.2 + i * 0.05, duration: 0.7, ease: EASE }}>
                    <Link to={l.to} className="d block py-1.5 text-[clamp(44px,13vw,72px)] no-underline">{l.label}</Link>
                  </motion.div>
                </div>
              ))}
            </nav>
            <div className="mt-auto flex flex-col gap-6 pt-10">
              <div className="flex flex-wrap gap-3">
                <Link className="btn light" to="/courses">Explore courses</Link>
                {me ? <Link className="btn ghost-w" to="/account">My courses</Link> : <Link className="btn ghost-w" to={signInHref}>Log in</Link>}
              </div>
              {me && (
                <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-white/85">
                  <span className="[overflow-wrap:anywhere]">Signed in as {me.email}</span>
                  <button type="button" onClick={() => { auth.signOut(); navigate('/'); }} className="min-h-11 font-bold text-white underline underline-offset-4">Sign out</button>
                </div>
              )}
              <div className="flex flex-col gap-1 text-white/80">
                <a href={CONTACT.tel}>{CONTACT.phone}</a>
                <a href={`mailto:${CONTACT.email}`}>{CONTACT.email}</a>
                <a href={SOCIAL.youtube} target="_blank" rel="noopener">YouTube</a>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

/** Initial + first name chip. Opens a small menu: My courses, Orders and tracking, Profile, Sign out. */
function AccountMenu({ name, letter, onSignOut }: { name: string; letter: string; onSignOut: () => void }) {
  const [open, setOpen] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const btn = useRef<HTMLButtonElement>(null);
  const id = useId();
  const loc = useLocation();
  useEffect(() => setOpen(false), [loc.pathname, loc.search]);
  useEffect(() => {
    if (!open) return;
    const down = (e: PointerEvent) => { if (!box.current?.contains(e.target as Node)) setOpen(false); };
    const key = (e: KeyboardEvent) => { if (e.key === 'Escape') { setOpen(false); btn.current?.focus(); } };
    document.addEventListener('pointerdown', down);
    document.addEventListener('keydown', key);
    const first = box.current?.querySelector<HTMLElement>('[role="menuitem"]');
    first?.focus();
    return () => { document.removeEventListener('pointerdown', down); document.removeEventListener('keydown', key); };
  }, [open]);
  const onMenuKey = (e: React.KeyboardEvent) => {
    if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return;
    e.preventDefault();
    const items = [...(box.current?.querySelectorAll<HTMLElement>('[role="menuitem"]') ?? [])];
    const i = items.indexOf(document.activeElement as HTMLElement);
    items[(i + (e.key === 'ArrowDown' ? 1 : -1) + items.length) % items.length]?.focus();
  };
  const item = 'flex min-h-11 w-full items-center gap-3 rounded-[12px] px-3 text-left text-[15px] font-semibold text-ink no-underline outline-none hover:bg-ink/[.06] focus-visible:bg-ink/[.06]';
  return (
    <div ref={box} className="relative">
      <button ref={btn} type="button" onClick={() => setOpen((o) => !o)} aria-haspopup="menu" aria-expanded={open} aria-controls={id}
        aria-label={`Account menu for ${name}`}
        className="flex h-11 items-center gap-2 rounded-full pl-1 pr-1 text-[15px] font-semibold text-ink-2 transition-colors hover:bg-ink/5 hover:text-ink md:pr-3">
        <span className="grid h-9 w-9 place-items-center rounded-full bg-brand text-[15px] font-bold text-white">{letter}</span>
        <span className="hidden max-w-[10ch] truncate md:inline">{name}</span>
        <CaretDownIcon size={13} weight="bold" className={`hidden transition-transform md:inline ${open ? 'rotate-180' : ''}`} />
      </button>
      <AnimatePresence>
        {open && (
          <motion.div id={id} role="menu" aria-label="Account" onKeyDown={onMenuKey}
            initial={{ opacity: 0, y: -6, scale: 0.98 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: -4, scale: 0.98 }} transition={{ duration: 0.2, ease: EASE }}
            className="absolute right-0 top-[calc(100%+10px)] z-10 flex w-[240px] origin-top-right flex-col gap-0.5 rounded-[20px] bg-card p-2 shadow-[0_24px_60px_-24px_rgba(12,12,16,.45)] ring-1 ring-line">
            <Link role="menuitem" to="/account" className={item}><BooksIcon size={18} weight="bold" className="text-brand" /> My courses</Link>
            <Link role="menuitem" to="/account?tab=orders" className={item}><PackageIcon size={18} weight="bold" className="text-brand" /> Orders and tracking</Link>
            <Link role="menuitem" to="/account?tab=profile" className={item}><UserIcon size={18} weight="bold" className="text-brand" /> Profile</Link>
            <div className="my-1 h-px bg-line" />
            <button role="menuitem" type="button" onClick={onSignOut} className={item}><SignOutIcon size={18} weight="bold" className="text-ink-3" /> Sign out</button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
