import { FacebookLogoIcon, InstagramLogoIcon, TelegramLogoIcon, WhatsappLogoIcon, YoutubeLogoIcon } from '@phosphor-icons/react';
import { motion, useScroll, useTransform } from 'motion/react';
import { useRef } from 'react';
import { Link } from 'react-router';
import { CONTACT, RM_ATOM, SOCIAL, TELEGRAM } from '../data/catalog';
import { LEGAL_PAGES } from '../data/legal';
import { Arrow, EASE, FitText, Magnetic, Words } from '../lib/motion';
import RMMark from './RMMark';

export default function Footer() {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end end'] });
  const y = useTransform(scrollYProgress, [0.5, 1], ['30%', '0%']);

  return (
    <footer ref={ref} className="relative overflow-hidden bg-brand text-white">
      <div className="wrap pt-[clamp(80px,10vw,140px)]">
        <div className="flex flex-col gap-10 lg:flex-row lg:items-end lg:justify-between">
          <h2 className="d max-w-[15ch] text-[clamp(48px,7vw,120px)]">
            <Words inView text="Your attempt date is fixed." stagger={0.04} />{' '}
            <span className="text-hi"><Words inView text="Your plan should be too." delay={0.2} stagger={0.04} /></span>
          </h2>
          <div className="flex flex-wrap gap-3 lg:pb-3">
            <Magnetic><Link className="btn light" to="/courses">Explore courses <Arrow /></Link></Magnetic>
            <a className="btn ghost-w" href={CONTACT.whatsapp} target="_blank" rel="noopener"><WhatsappLogoIcon size={20} weight="fill" />WhatsApp us</a>
          </div>
        </div>

        <div className="mt-[clamp(64px,8vw,112px)] grid gap-10 border-t border-white/20 pt-12 sm:grid-cols-2 lg:grid-cols-[1.3fr_1fr_1fr_1fr_1.4fr]">
          <div className="flex flex-col gap-5">
            <Link to="/" aria-label="Rahul Malkan, home" className="group w-fit"><RMMark tone="petrol" className="h-14 w-auto overflow-visible" /></Link>
            <p className="max-w-[30ch] text-[17px] leading-relaxed text-white/80">CFA® Level I, CA Final, CA Inter and CA Foundation classes from Prof. Rahul Malkan, in Kandivali and online.</p>
            <div className="flex gap-2">
              {([[SOCIAL.youtube, YoutubeLogoIcon, 'YouTube'], [SOCIAL.instagram, InstagramLogoIcon, 'Instagram'], [SOCIAL.facebook, FacebookLogoIcon, 'Facebook'], [TELEGRAM[2].href, TelegramLogoIcon, 'Telegram']] as const).map(([href, I, label]) => (
                <a key={label} href={href} target="_blank" rel="noopener" aria-label={label} className="grid h-11 w-11 place-items-center rounded-full bg-white/10 transition-colors hover:bg-hi hover:text-ink">
                  <I size={20} weight="fill" />
                </a>
              ))}
            </div>
          </div>
          <FootCol title="Learn" links={[['CFA® Level I', '/courses/cfa-level-1'], ['CA Final', '/courses?exam=CA%20Final'], ['CA Inter', '/courses?exam=CA%20Inter'], ['CA Foundation', '/courses?exam=CA%20Foundation'], ['Books', '/courses?kind=book'], ['RM Atom', RM_ATOM]]} />
          <FootCol title="Free" links={[['Free library', '/free-material'], ...TELEGRAM.map((t) => [t.label, t.href] as [string, string]), ['YouTube', SOCIAL.youtube]]} />
          <FootCol title="Company" links={[['About', '/about'], ['Live batches', '/live'], ['Contact', '/contact'], ['Refund policy', '/legal/refunds']]} />
          <div className="flex flex-col gap-3">
            <div className="mono text-white/60">Visit</div>
            <p className="leading-relaxed text-white/80">{CONTACT.address}</p>
            <a className="ul w-fit font-bold" href={CONTACT.tel}>{CONTACT.phone}</a>
            <a className="ul w-fit font-bold" href={`mailto:${CONTACT.email}`}>{CONTACT.email}</a>
            <span className="text-white/60">{CONTACT.hours}</span>
          </div>
        </div>
      </div>

      <motion.div style={{ y }} className="px-[clamp(12px,2vw,28px)] pt-16" aria-hidden="true">
        <FitText className="d select-none leading-[.76] tracking-[-.055em]">
          {'Rahul Malkan'.split('').map((ch, i) => (
            <motion.span key={i} className="inline-block" initial={{ y: '40%', opacity: 0 }} whileInView={{ y: 0, opacity: 1 }} viewport={{ once: true }} transition={{ delay: i * 0.035, duration: 0.9, ease: EASE }}>
              {ch === ' ' ? ' ' : ch}
            </motion.span>
          ))}
        </FitText>
      </motion.div>

      <div className="wrap flex flex-col gap-2 border-t border-white/20 py-6 text-[13.5px] text-white/60 md:flex-row md:justify-between">
        <div className="flex flex-col gap-2">
          <span>© {new Date().getFullYear()} Rahul Malkan. All rights reserved.</span>
          <nav aria-label="Policies" className="flex flex-wrap gap-x-5 gap-y-1">
            {LEGAL_PAGES.map((p) => <Link key={p.slug} to={`/legal/${p.slug}`} className="ul text-white/75 hover:text-white">{p.title}</Link>)}
          </nav>
        </div>
        <span className="max-w-[760px] md:text-right">CFA® is a registered trademark owned by CFA Institute, which does not endorse this site. FRM® is a registered trademark of GARP.</span>
      </div>
    </footer>
  );
}

function FootCol({ title, links }: { title: string; links: [string, string][] }) {
  return (
    <div className="flex flex-col gap-2.5">
      <div className="mono text-white/60">{title}</div>
      {links.map(([l, h]) =>
        h.startsWith('http')
          ? <a key={l} href={h} target="_blank" rel="noopener" className="ul w-fit text-white/85 hover:text-white">{l}</a>
          : <Link key={l} to={h} className="ul w-fit text-white/85 hover:text-white">{l}</Link>,
      )}
    </div>
  );
}
