import { ListIcon, MagnifyingGlassIcon, XIcon } from '@phosphor-icons/react';
import { AnimatePresence, motion, useMotionValueEvent, useScroll } from 'motion/react';
import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router';
import { CONTACT, NEXT_BATCH, SOCIAL, STORE, ytUrl } from '../data/catalog';
import { ArrowUR, EASE } from '../lib/motion';
import { useCommandK } from './CommandK';

const LINKS = [
  { to: '/courses', label: 'Courses' },
  { to: '/live', label: 'Live batches' },
  { to: '/free', label: 'Free library' },
  { to: '/about', label: 'About' },
  { to: '/contact', label: 'Contact' },
];

export function Logo({ light = false }: { light?: boolean }) {
  return (
    <Link to="/" aria-label="Rahul Malkan, home" className="group flex items-center gap-2.5 no-underline">
      <span className={`grid h-10 w-10 place-items-center rounded-full transition-transform duration-500 group-hover:-rotate-12 ${light ? 'bg-white text-brand' : 'bg-brand text-white'}`}>
        <span className="h text-[15px] tracking-[-.06em]">RM</span>
      </span>
      <span className="h whitespace-nowrap text-[21px]">Rahul Malkan</span>
    </Link>
  );
}

export default function Nav() {
  const { scrollY } = useScroll();
  const [hidden, setHidden] = useState(false);
  const [menu, setMenu] = useState(false);
  const { open } = useCommandK();
  const loc = useLocation();

  useMotionValueEvent(scrollY, 'change', (y) => {
    const prev = scrollY.getPrevious() ?? 0;
    if (y < 400 || y < prev - 2) setHidden(false);
    else if (y > prev + 2) setHidden(true);
  });
  useEffect(() => setMenu(false), [loc.pathname]);
  useEffect(() => { document.documentElement.style.overflow = menu ? 'hidden' : ''; }, [menu]);

  return (
    <>
      <a href={ytUrl(NEXT_BATCH.video)} target="_blank" rel="noopener" className="group block bg-ink text-white no-underline">
        <div className="wrap flex items-center justify-center gap-3 py-2.5 text-[14px] font-medium">
          <span className="tag hi !py-1">New batch</span>
          <span className="truncate">CA Final FR starts 2 Jan 2027</span>
          <span className="hidden items-center gap-1 font-bold text-hi sm:inline-flex">Watch the intro <ArrowUR size={13} /></span>
        </div>
      </a>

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
            <a className="hidden px-3 text-[15px] font-semibold text-ink-2 no-underline hover:text-ink md:inline" href={`${STORE}/my-account/`}>Log in</a>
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
                <a className="btn ghost-w" href={`${STORE}/my-account/`}>Log in</a>
              </div>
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
