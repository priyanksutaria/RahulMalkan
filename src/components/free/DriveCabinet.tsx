import { GoogleDriveLogoIcon } from '@phosphor-icons/react';
import { useInView, useReducedMotion } from 'motion/react';
import { type CSSProperties, useEffect, useRef, useState } from 'react';
import { ArrowUR, Magnetic, Reveal, Words } from '../../lib/motion';
import { DRIVE, DRIVE_HREF, driveFolder } from './data';

/**
 * The shared Google Drive as a filing cabinet: one drawer per exam. Pointing at
 * a drawer pulls it out and shows the hanging folders inside; clicking opens
 * that exam's folder on Drive. Built from CSS planes (preserve-3d), like the
 * shelves below. Each drawer sits in a still slot that holds the hover, so a
 * drawer sliding towards you never slips out from under the pointer.
 */
export default function DriveCabinet() {
  const reduce = useReducedMotion();
  const cab = useRef<HTMLDivElement>(null);
  const seen = useInView(cab, { once: true, amount: 0.45 });
  const [wave, setWave] = useState<number | null>(null);

  // once in view: each drawer slides out and back, top to bottom
  useEffect(() => {
    if (!seen || reduce) return;
    const timers = DRIVE.map((_, i) => window.setTimeout(() => setWave(i), 250 + i * 170));
    timers.push(window.setTimeout(() => setWave(null), 250 + DRIVE.length * 170 + 520));
    return () => timers.forEach(clearTimeout);
  }, [seen, reduce]);

  const folders = DRIVE.reduce((a, d) => a + d.tabs.length, 0);

  return (
    <section className="fl-drive relative overflow-hidden py-[clamp(72px,9vw,128px)] text-paper" aria-labelledby="drive-h">
      <div className="wrap grid items-center gap-[clamp(48px,6vw,96px)] lg:grid-cols-[minmax(0,.9fr)_minmax(0,1.1fr)]">
        <div className="flex flex-col gap-7">
          <h2 id="drive-h" className="d text-[clamp(48px,6.2vw,96px)]">
            <Words inView text="Seven exams," stagger={0.05} /><br />
            <span className="text-hi"><Words inView text="one drive." delay={0.15} stagger={0.05} /></span>
          </h2>
          <Reveal delay={0.1}>
            <p className="max-w-[42ch] text-[19px] leading-relaxed text-paper/75">
              Study material for CFA®, CA, FRM, ACCA, US CMA, CAIA and NISM, sorted by level on Google Drive. Open a drawer to go straight to that exam.
            </p>
          </Reveal>
          <Reveal delay={0.18} className="flex flex-wrap items-center gap-x-6 gap-y-4">
            <Magnetic>
              <a href={DRIVE_HREF} target="_blank" rel="noopener" className="btn light md:!min-h-[60px] md:!px-8 md:!text-[17px]">
                <GoogleDriveLogoIcon size={20} weight="bold" aria-hidden="true" /> Open the full drive <ArrowUR />
              </a>
            </Magnetic>
            <span className="num text-[15px] text-paper/60">{DRIVE.length} exams, {folders} folders, no sign-up</span>
          </Reveal>
        </div>

        <div className="fl-cab-scene relative mx-auto w-full max-w-[560px] pb-10 pt-16 sm:pt-20">
          <div ref={cab} className="fl-cab fl-3d" role="list" aria-label="Exam folders on Google Drive">
            <span aria-hidden="true" className="fl-cab-top fl-face" />
            <span aria-hidden="true" className="fl-cab-side fl-cab-r fl-face" />
            <span aria-hidden="true" className="fl-cab-side fl-cab-l fl-face" />
            {DRIVE.map((d, i) => (
              <div role="listitem" key={d.id} className="fl-3d">
                <a
                  href={driveFolder(d.id)} target="_blank" rel="noopener"
                  className="fl-slot fl-3d"
                  data-open={wave === i || undefined}
                  aria-label={`${d.name} folder on Google Drive: ${d.tabs.join(', ')}. Opens in a new tab.`}
                >
                  <span className="fl-drawer fl-3d" aria-hidden="true">
                    <span className="fl-dr-wall fl-dr-l" />
                    <span className="fl-dr-wall fl-dr-r" />
                    <span className="fl-dr-floor" />
                    {d.tabs.map((t, j) => (
                      <span key={t} className="fl-folder" style={{ '--z': `${-14 - j * 30}px`, '--x': `${4 + (j % 3) * 31}%` } as CSSProperties}>
                        <span className="fl-tab mono">{t}</span>
                      </span>
                    ))}
                    <span className="fl-dr-front">
                      <span className="fl-dr-card"><span className="d">{d.code}{d.reg && <sup className="text-[.5em]">®</sup>}</span></span>
                      <span className="fl-dr-meta mono">{d.tabs.length} {d.tabs.length === 1 ? 'folder' : 'folders'}</span>
                      <span className="fl-dr-handle" />
                    </span>
                  </span>
                </a>
              </div>
            ))}
          </div>
          <span aria-hidden="true" className="fl-cab-shadow" />
        </div>
      </div>
    </section>
  );
}
