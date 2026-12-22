import { DownloadSimpleIcon, FilePdfIcon, PlayIcon, TelegramLogoIcon } from '@phosphor-icons/react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { type ReactNode, useState } from 'react';
import { ArrowUR, EASE } from '../../lib/motion';
import { tone } from '../Bits';
import { type Item, isPdf, plainTitle } from './data';
import Player, { playlistId } from './Player';

const examLabel = (e: string) => (e === 'All' ? 'All CA' : e);

function kindOf(f: Item) {
  const pdf = isPdf(f), group = f.type === 'Group';
  return {
    pdf, group,
    Icon: pdf ? FilePdfIcon : group ? TelegramLogoIcon : PlayIcon,
    kicker: pdf ? 'PDF' : group ? 'Telegram' : 'Lectures',
    verb: pdf ? 'Download' : group ? 'Join' : 'Watch',
    title: group ? f.title.replace(/^telegram\s*·\s*/i, '') : plainTitle(f.title),
  };
}

const label = (f: Item, k: ReturnType<typeof kindOf>) =>
  `${k.verb}: ${plainTitle(f.title)}${k.pdf && f.size ? `, PDF, ${f.size}` : ''}${playlistId(f.href) ? ', plays on this page' : ', opens in a new tab'}`;

/** A link for files and groups; a button that opens the on-page player for a lecture playlist. */
function Open({ f, className, aria, style, onPlay, children }: {
  f: Item; className: string; aria: string; style?: React.CSSProperties; onPlay: (f: Item) => void; children: ReactNode;
}) {
  return playlistId(f.href)
    ? <button type="button" className={`${className} w-full text-left`} aria-label={aria} style={style} onClick={() => onPlay(f)}>{children}</button>
    : <a href={f.href} target="_blank" rel="noopener" className={className} aria-label={aria} style={style}>{children}</a>;
}

function usePlayer() {
  const [playing, setPlaying] = useState<Item | null>(null);
  const el = playing && playlistId(playing.href) ? <Player href={playing.href} title={plainTitle(playing.title)} open onClose={() => setPlaying(null)} /> : null;
  return [setPlaying, el] as const;
}

/** Things that are not books (revision lectures, Telegram groups) as tickets on the desk. */
export function Tickets({ items }: { items: Item[] }) {
  const reduce = useReducedMotion();
  const [play, player] = usePlayer();
  if (!items.length) return null;
  return (
    <div className="flex flex-col gap-6">
      <h3 className="h text-[clamp(26px,2.6vw,36px)]">Lectures and doubt groups</h3>
      <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4" role="list">
        <AnimatePresence initial={false} mode="popLayout">
          {items.map((f, i) => {
            const k = kindOf(f);
            return (
              <motion.li key={f.href} layout="position"
                initial={reduce ? false : { opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 20 }}
                viewport={{ once: true }} transition={{ duration: 0.7, delay: reduce ? 0 : i * 0.06, ease: EASE }}
              >
                <Open f={f} onPlay={play} aria={label(f, k)} className="fl-ticket group" style={{ ['--tilt' as string]: `${i % 2 ? 1.6 : -1.4}deg` }}>
                  <span className="fl-stub" aria-hidden="true"><k.Icon size={26} weight="fill" /></span>
                  <span className="flex min-w-0 flex-1 flex-col gap-3 p-5 pl-6">
                    <span className="mono text-ink-3">{k.kicker}, {examLabel(f.exam)}</span>
                    <span className="h text-[21px] leading-[1.1]">{k.title}</span>
                    <span className="mt-auto flex items-center gap-1.5 text-[15px] font-bold text-brand">{k.verb} {playlistId(f.href) ? <PlayIcon size={14} weight="fill" /> : <ArrowUR size={14} />}</span>
                  </span>
                </Open>
              </motion.li>
            );
          })}
        </AnimatePresence>
      </ul>
      {player}
    </div>
  );
}

/** The plain index: every file on one scannable list. */
export function FileList({ items }: { items: Item[] }) {
  const reduce = useReducedMotion();
  const [play, player] = usePlayer();
  return (
    <div>
      <div className="mono hidden grid-cols-[150px_minmax(0,1fr)_120px_96px_150px] gap-6 border-b border-paper/25 px-4 pb-3 text-paper/50 md:grid" aria-hidden="true">
        <span>Exam</span><span>Title</span><span>Kind</span><span className="text-right">Size</span><span />
      </div>
      <ul role="list">
        <AnimatePresence initial={false} mode="popLayout">
          {items.map((f, i) => {
            const k = kindOf(f);
            const t = tone(f.exam);
            return (
              <motion.li key={f.href} layout="position" className="border-b border-paper/12"
                initial={reduce ? false : { opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
                transition={{ duration: 0.45, delay: reduce ? 0 : Math.min(i, 12) * 0.025, ease: EASE }}
              >
                <Open f={f} onPlay={play} aria={label(f, k)}
                  className="group relative grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-4 gap-y-1 px-2 py-4 no-underline md:grid-cols-[150px_minmax(0,1fr)_120px_96px_150px] md:gap-6 md:px-4 md:py-5">
                  <span className="absolute inset-0 origin-bottom scale-y-0 bg-paper transition-transform duration-500 [transition-timing-function:var(--ease-out-expo)] group-hover:scale-y-100 group-focus-visible:scale-y-100" aria-hidden="true" />
                  <span className="relative hidden items-center gap-3 md:flex">
                    <span className="h-3.5 w-3.5 shrink-0 rounded-[4px] ring-1 ring-paper/30" style={{ background: f.exam === 'All' ? 'transparent' : t.bg }} />
                    <span className="mono text-paper/60 transition-colors group-hover:text-ink-3">{examLabel(f.exam)}</span>
                  </span>
                  <span className="relative min-w-0">
                    <span className="block text-[18px] font-bold leading-snug transition-colors group-hover:text-ink md:text-[19px]">{k.title}</span>
                    <span className="num mt-1 block text-[14px] text-paper/60 transition-colors group-hover:text-ink-3 md:hidden">{examLabel(f.exam)}, {f.type}{k.pdf && f.size ? `, ${f.size}` : ''}</span>
                  </span>
                  <span className="relative hidden text-[15px] text-paper/70 transition-colors group-hover:text-ink-2 md:block">{f.type}</span>
                  <span className="num relative hidden text-right font-mono text-[14px] text-paper/70 transition-colors group-hover:text-ink-2 md:block">{k.pdf ? f.size ?? 'PDF' : ''}</span>
                  <span className="relative flex items-center justify-end gap-2 text-[15px] font-bold text-hi transition-colors group-hover:text-brand">
                    <span className="hidden md:inline">{k.verb}</span>
                    <span className="grid h-11 w-11 place-items-center rounded-full bg-paper/10 transition-colors group-hover:bg-brand group-hover:text-white">
                      {k.pdf ? <DownloadSimpleIcon size={18} weight="bold" aria-hidden="true" /> : <ArrowUR size={16} className="" />}
                    </span>
                  </span>
                </Open>
              </motion.li>
            );
          })}
        </AnimatePresence>
      </ul>
      {player}
    </div>
  );
}
