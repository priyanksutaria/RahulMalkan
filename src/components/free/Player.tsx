import { ArrowSquareOutIcon, XIcon } from '@phosphor-icons/react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { EASE } from '../../lib/motion';

/** The playlist id of a YouTube playlist link, or null for any other link. */
export const playlistId = (href: string) => (/youtube\.com\//.test(href) ? href.match(/[?&]list=([\w-]+)/)?.[1] ?? null : null);
/** The first video of that link, if it names one: embedding a video with its list is the most reliable player. */
const videoId = (href: string) => href.match(/[?&]v=([\w-]{11})/)?.[1];

/**
 * Plays a YouTube playlist on this page, so the free lectures never send students to another site.
 * The privacy-enhanced player (youtube-nocookie) only loads once the sheet is opened.
 */
export default function Player({ href, title, open, onClose }: { href: string; title: string; open: boolean; onClose: () => void }) {
  const list = playlistId(href) ?? '';
  const first = videoId(href);
  const reduce = useReducedMotion();
  const closeRef = useRef<HTMLButtonElement>(null);
  const back = useRef<Element | null>(null);

  useEffect(() => {
    if (!open) return;
    back.current = document.activeElement;
    const html = document.documentElement;
    const prev = html.style.overflow;
    html.style.overflow = 'hidden';
    const t = setTimeout(() => closeRef.current?.focus(), 50);
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', onKey);
    return () => {
      clearTimeout(t);
      window.removeEventListener('keydown', onKey);
      html.style.overflow = prev;
      (back.current as HTMLElement | null)?.focus?.();
    };
  }, [open, onClose]);

  return createPortal(
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-[100] grid place-items-center bg-ink/80 p-4 md:p-8" data-lenis-prevent
          initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: reduce ? 0 : 0.3 }}
          onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
        >
          <motion.div
            role="dialog" aria-modal="true" aria-label={title}
            className="flex w-full max-w-[1100px] flex-col gap-4"
            initial={reduce ? false : { y: 30, scale: 0.98 }} animate={{ y: 0, scale: 1 }} exit={{ y: 20, opacity: 0 }}
            transition={{ duration: 0.5, ease: EASE }}
          >
            <div className="flex items-center justify-between gap-4 text-paper">
              <h2 className="h min-w-0 truncate text-[clamp(20px,2.4vw,28px)]">{title}</h2>
              <div className="flex shrink-0 items-center gap-2">
                <a className="hidden items-center gap-2 rounded-full px-4 py-2.5 text-[14.5px] font-bold text-paper/80 ring-1 ring-paper/25 transition-colors hover:text-paper sm:flex"
                  href={`https://www.youtube.com/playlist?list=${list}`} target="_blank" rel="noopener">
                  Open on YouTube <ArrowSquareOutIcon size={16} weight="bold" />
                </a>
                <button ref={closeRef} type="button" onClick={onClose} aria-label="Close the lectures"
                  className="grid h-11 w-11 place-items-center rounded-full bg-paper text-ink transition-transform active:scale-95">
                  <XIcon size={18} weight="bold" />
                </button>
              </div>
            </div>
            <div className="relative aspect-video w-full overflow-hidden rounded-[20px] bg-ink ring-1 ring-paper/15">
              <iframe
                className="absolute inset-0 h-full w-full"
                src={`https://www.youtube-nocookie.com/embed/${first ?? 'videoseries'}?list=${list}&rel=0`}
                title={title}
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                referrerPolicy="strict-origin-when-cross-origin"
                allowFullScreen
              />
            </div>
            <p className="text-[14px] text-paper/60">Use the playlist button in the player to jump to any lecture.</p>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body,
  );
}
