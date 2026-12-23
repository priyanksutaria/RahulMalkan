import { DownloadSimpleIcon } from '@phosphor-icons/react';
import { motion, useReducedMotion } from 'motion/react';
import { useEffect, useRef } from 'react';
import { useLocation } from 'react-router';
import { SUPER5, super5Upcoming } from '../../data/catalog';
import { fileSize } from '../../lib/api';
import { Magnetic, Reveal, Words } from '../../lib/motion';

/**
 * The Super 5 Marathon notes, in a section of their own right under the hero: the real cover as a
 * booklet on the desk and one download. The strip above the nav links here
 * (/free-material#super-5), so the section scrolls itself into view for that hash.
 */
export default function Super5() {
  const ref = useRef<HTMLElement>(null);
  const reduce = useReducedMotion();
  const { hash } = useLocation();
  const upcoming = super5Upcoming();
  const size = fileSize(SUPER5.bytes);

  // arriving from another page, the section mounts after the page curtain lifts
  useEffect(() => {
    if (hash !== '#super-5') return;
    const t = window.setTimeout(() => ref.current?.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' }), 750);
    return () => clearTimeout(t);
  }, [hash, reduce]);

  return (
    <section ref={ref} id="super-5" aria-labelledby="super-5-h" className="fl-dark relative scroll-mt-4 overflow-hidden bg-brand-dk py-[clamp(64px,8vw,120px)] text-paper">
      <div className="wrap grid items-center gap-[clamp(48px,6vw,96px)] lg:grid-cols-[minmax(0,.85fr)_minmax(0,1.15fr)]">
        <a
          href={SUPER5.href} target="_blank" rel="noopener"
          aria-label={`Download ${SUPER5.title}, ${SUPER5.subject}, PDF, ${size}. Opens in a new tab.`}
          className="group relative mx-auto block w-[min(78vw,400px)] no-underline"
        >
          <motion.span
            className="block"
            initial={reduce ? false : { opacity: 0, y: 40, rotate: -9 }}
            whileInView={{ opacity: 1, y: 0, rotate: -4 }}
            whileHover={reduce ? undefined : { rotate: -1.5, y: -10 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{ type: 'spring', stiffness: 110, damping: 18 }}
          >
            {/* the booklet: cover, a sliver of page edges and a desk shadow */}
            <span aria-hidden="true" className="absolute inset-0 translate-x-[7px] translate-y-[6px] rounded-[4px] bg-paper-2" />
            <span aria-hidden="true" className="absolute inset-0 translate-x-[4px] translate-y-[3px] rounded-[4px] bg-card" />
            <img
              src={SUPER5.cover} width={900} height={1274} alt="" decoding="async"
              className="relative block h-auto w-full rounded-[4px] shadow-[0_44px_70px_-30px_rgba(2,14,18,.95)]"
            />
          </motion.span>
          <span aria-hidden="true" className="mono absolute -right-3 -top-4 rotate-[10deg] rounded-md bg-hi px-3 py-1.5 !text-[15px] !font-bold !tracking-[.14em] text-ink shadow-[0_12px_24px_-12px_rgba(2,14,18,.8)]">
            Free
          </span>
        </a>

        <div className="flex flex-col gap-8">
          <Reveal>
            <span className="tag hi !py-1.5">{upcoming ? `Marathon on ${SUPER5.dates}` : 'CA Inter revision'}</span>
          </Reveal>
          <h2 id="super-5-h" className="d text-[clamp(52px,6.4vw,104px)]">
            <Words inView text="Super 5" stagger={0.05} /><br />
            <span className="text-hi"><Words inView text="Marathon Notes" delay={0.12} stagger={0.05} /></span>
          </h2>
          <Reveal delay={0.1}>
            <p className="max-w-[46ch] text-[19px] leading-relaxed text-paper/75">
              All of {SUPER5.subject} in one book: short theory for every AS, solved exam and RTP questions, Schedule III formats and exam tips.
              {upcoming ? ` Keep it open through the marathon on ${SUPER5.dates}.` : ' Read it chapter by chapter in the last days before the exam.'}
            </p>
          </Reveal>
          <Reveal delay={0.16}>
            <dl className="flex flex-wrap gap-x-10 gap-y-4 border-y border-paper/15 py-5">
              {[['Chapters', SUPER5.chapters], ['Pages', SUPER5.pages], ['Fee', '₹0']].map(([k, v]) => (
                <div key={k} className="flex flex-col gap-1">
                  <dt className="mono text-paper/55">{k}</dt>
                  <dd className="d num m-0 text-[clamp(34px,3.4vw,48px)] leading-none">{v}</dd>
                </div>
              ))}
            </dl>
          </Reveal>
          <Reveal delay={0.22} className="flex flex-wrap items-center gap-x-6 gap-y-4">
            <Magnetic>
              <a href={SUPER5.href} target="_blank" rel="noopener" className="btn light md:!min-h-[60px] md:!px-8 md:!text-[17px]">
                <DownloadSimpleIcon size={20} weight="bold" aria-hidden="true" /> Download the notes
              </a>
            </Magnetic>
            <span className="num text-[15px] text-paper/60">PDF, {size}, no sign-up</span>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
