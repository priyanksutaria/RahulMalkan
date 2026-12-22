import { CaretDownIcon, EnvelopeSimpleIcon, MapPinIcon, PhoneIcon, WhatsappLogoIcon } from '@phosphor-icons/react';
import { motion } from 'motion/react';
import { Fragment, type ReactNode, useEffect, useRef, useState } from 'react';
import { Link, useParams } from 'react-router';
import { CONTACT } from '../data/catalog';
import { type Block, BUSINESS, LEGAL_PAGES, LEGAL_UPDATED, type LegalDoc, type LegalSection, legalBySlug } from '../data/legal';
import { ArrowUR, EASE, Reveal, Words } from '../lib/motion';
import NotFound from './NotFound';

/** Turns [label](href) and **bold** inside a policy string into elements. */
function inline(text: string): ReactNode[] {
  return text.split(/(\[[^\]]+\]\([^)]+\)|\*\*[^*]+\*\*)/g).filter(Boolean).map((part, i) => {
    const link = /^\[([^\]]+)\]\(([^)]+)\)$/.exec(part);
    if (link) {
      const [, label, href] = link;
      const cls = 'font-semibold text-ink underline decoration-line-2 decoration-[1.5px] underline-offset-[5px] transition-colors hover:decoration-brand';
      if (href.startsWith('/')) return <Link key={i} className={cls} to={href}>{label}</Link>;
      const ext = href.startsWith('http');
      return <a key={i} className={cls} href={href} {...(ext ? { target: '_blank', rel: 'noopener' } : {})}>{label}</a>;
    }
    if (part.startsWith('**') && part.endsWith('**')) return <strong key={i} className="font-bold text-ink">{part.slice(2, -2)}</strong>;
    return <Fragment key={i}>{part}</Fragment>;
  });
}

function BlockView({ b }: { b: Block }) {
  if (typeof b === 'string') return <p>{inline(b)}</p>;
  if ('ul' in b) {
    return (
      <ul className="flex flex-col gap-3">
        {b.ul.map((li, i) => (
          <li key={i} className="relative pl-6 before:absolute before:left-0 before:top-[.72em] before:h-[7px] before:w-[7px] before:rounded-full before:bg-brand">{inline(li)}</li>
        ))}
      </ul>
    );
  }
  if ('rows' in b) {
    return (
      <dl className="divide-y divide-line overflow-hidden rounded-[20px] bg-card ring-1 ring-line">
        {b.rows.map(([k, v]) => (
          <div key={k} className="grid gap-1 px-5 py-4 sm:grid-cols-[minmax(0,15ch)_1fr] sm:gap-6">
            <dt className="text-[15px] font-bold leading-snug text-ink sm:pt-[3px]">{k}</dt>
            <dd className="text-[16px] leading-relaxed">{inline(v)}</dd>
          </div>
        ))}
      </dl>
    );
  }
  return <p className="rounded-[20px] bg-brand/[.07] px-5 py-4 text-ink">{inline(b.note)}</p>;
}

/** Highlights the section currently in the reading band of the screen. */
function useActive(ids: string[]) {
  const [active, setActive] = useState(ids[0]);
  useEffect(() => {
    const els = ids.map((id) => document.getElementById(id)).filter((e): e is HTMLElement => !!e);
    const io = new IntersectionObserver(
      (entries) => {
        const hit = entries.filter((e) => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)[0];
        if (hit) setActive(hit.target.id);
      },
      { rootMargin: '-18% 0px -72% 0px' },
    );
    els.forEach((e) => io.observe(e));
    return () => io.disconnect();
  }, [ids]);
  return active;
}

function jump(e: React.MouseEvent, id: string) {
  const el = document.getElementById(id);
  if (!el) return;
  e.preventDefault();
  el.scrollIntoView();
  window.history.replaceState(window.history.state, '', `#${id}`);
}

function Toc({ sections, active, onPick }: { sections: LegalSection[]; active?: string; onPick?: () => void }) {
  return (
    <ol className="flex flex-col">
      {sections.map((s, i) => {
        const on = s.id === active;
        return (
          <li key={s.id}>
            <a
              href={`#${s.id}`}
              onClick={(e) => { jump(e, s.id); onPick?.(); }}
              aria-current={on ? 'location' : undefined}
              className={`group flex gap-3 border-l-2 py-[7px] pl-4 text-[15px] leading-snug no-underline transition-colors ${on ? 'border-brand font-bold text-ink' : 'border-line text-ink-3 hover:border-line-2 hover:text-ink'}`}
            >
              <span className={`num mono !text-[11px] pt-[3px] ${on ? 'text-brand' : 'text-ink-3'}`}>{String(i + 1).padStart(2, '0')}</span>
              <span>{s.title}</span>
            </a>
          </li>
        );
      })}
    </ol>
  );
}

function Tabs({ current }: { current: string }) {
  return (
    <nav aria-label="Policies">
      <ul className="grid grid-cols-4 gap-1.5 sm:flex sm:gap-2">
        {LEGAL_PAGES.map((p) => {
          const on = p.slug === current;
          return (
            <li key={p.slug}>
              <Link
                to={`/legal/${p.slug}`}
                aria-current={on ? 'page' : undefined}
                className={`chip inline-flex w-full items-center justify-center !px-2 no-underline sm:w-auto sm:!px-[18px] ${on ? '!border-ink !bg-ink !text-paper' : ''}`}
              >{p.label}</Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

function ContactCard({ title }: { title: string }) {
  const rows: [typeof PhoneIcon, string, ReactNode][] = [
    [PhoneIcon, 'Phone', <a className="ul" href={CONTACT.tel}>{CONTACT.phone}</a>],
    [WhatsappLogoIcon, 'WhatsApp', <a className="ul" href={CONTACT.whatsapp} target="_blank" rel="noopener">{CONTACT.phone}</a>],
    [EnvelopeSimpleIcon, 'Email', <a className="ul break-all" href={`mailto:${CONTACT.email}`}>{CONTACT.email}</a>],
    [MapPinIcon, 'Address', <a className="ul" href={CONTACT.maps} target="_blank" rel="noopener">{CONTACT.address}</a>],
  ];
  return (
    <Reveal className="rounded-[28px] bg-brand p-7 text-white md:p-10">
      <div className="mono text-white/60">Contact</div>
      <h2 className="d mt-4 text-[clamp(34px,4vw,52px)] leading-[.95]">Questions about this policy?</h2>
      <p className="mt-4 max-w-[52ch] text-[17px] leading-relaxed text-white/75">
        Write to us or call. We reply within 2 working days. {CONTACT.hours}.
      </p>
      <dl className="mt-8 grid gap-x-8 gap-y-6 sm:grid-cols-2">
        {rows.map(([I, k, v]) => (
          <div key={k} className="flex gap-4">
            <span className="grid h-10 w-10 flex-none place-items-center rounded-full bg-white/10"><I size={18} weight="bold" /></span>
            <div className="min-w-0">
              <dt className="text-[13.5px] font-bold text-white/60">{k}</dt>
              <dd className="mt-0.5 text-[16px] font-bold leading-snug">{v}</dd>
            </div>
          </div>
        ))}
      </dl>
      <div className="mt-9 flex flex-wrap gap-3">
        <a className="btn light s" href={`${CONTACT.whatsapp}?text=${encodeURIComponent(`Hi, I have a question about your ${title}.`)}`} target="_blank" rel="noopener"><WhatsappLogoIcon size={18} weight="fill" />WhatsApp us</a>
        <a className="btn ghost-w s" href={`mailto:${CONTACT.email}?subject=${encodeURIComponent(title)}`}>Email us <ArrowUR /></a>
      </div>
      <p className="mt-8 border-t border-white/15 pt-5 text-[14px] leading-relaxed text-white/60">{BUSINESS.name}, offering the courses and books of {BUSINESS.brand}.</p>
    </Reveal>
  );
}

function LegalView({ doc }: { doc: LegalDoc }) {
  const ids = useRef(doc.sections.map((s) => s.id)).current;
  const active = useActive(ids);
  const details = useRef<HTMLDetailsElement>(null);

  return (
    <>
      <section className="wrap flex flex-col gap-7 pb-10 pt-12 md:pb-14 md:pt-20">
        <motion.div className="flex flex-wrap items-center gap-2" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, ease: EASE }}>
          <span className="tag brand">Legal</span>
          <span className="tag">Last updated {LEGAL_UPDATED}</span>
        </motion.div>
        <h1 className="d max-w-[17ch] text-balance text-[clamp(44px,6.2vw,92px)]"><Words text={doc.title} stagger={0.05} /></h1>
        <motion.p className="max-w-[60ch] text-[19px] leading-relaxed text-ink-2" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.35, duration: 0.9, ease: EASE }}>
          {doc.intro}
        </motion.p>
        <Tabs current={doc.slug} />
      </section>

      <section className="border-t border-line">
        <div className="wrap grid gap-10 pb-[clamp(64px,9vw,120px)] pt-10 lg:grid-cols-[minmax(0,290px)_minmax(0,1fr)] lg:gap-20 lg:pt-16">
          <aside className="lg:sticky lg:top-28 lg:self-start">
            <details ref={details} className="group rounded-[20px] bg-card ring-1 ring-line lg:hidden">
              <summary className="flex cursor-pointer list-none items-center justify-between px-5 py-4 font-bold [&::-webkit-details-marker]:hidden">
                On this page
                <CaretDownIcon size={18} weight="bold" className="transition-transform group-open:rotate-180" />
              </summary>
              <div className="px-5 pb-4"><Toc sections={doc.sections} active={active} onPick={() => details.current?.removeAttribute('open')} /></div>
            </details>
            <div className="hidden lg:block">
              <div className="mono mb-4 text-ink-3">On this page</div>
              <Toc sections={doc.sections} active={active} />
            </div>
          </aside>

          <article className="flex max-w-[65ch] flex-col gap-14">
            {doc.sections.map((s, i) => (
              <section key={s.id} id={s.id} className="scroll-mt-28">
                <div className="mono num text-brand">{String(i + 1).padStart(2, '0')}</div>
                <h2 className="h mt-3 text-[clamp(26px,2.6vw,34px)] leading-[1.1]">{s.title}</h2>
                <div className="mt-5 flex flex-col gap-4 text-[17px] leading-[1.7] text-ink-2">
                  {s.body.map((b, j) => <BlockView key={j} b={b} />)}
                </div>
              </section>
            ))}
            <ContactCard title={doc.title} />
          </article>
        </div>
      </section>
    </>
  );
}

/** One page for all four policies, picked by /legal/:slug. */
export default function Legal() {
  const { slug } = useParams();
  const doc = legalBySlug(slug);
  useEffect(() => {
    if (doc) document.title = `${doc.title} · Prof. Rahul Malkan`;
  }, [doc]);
  if (!doc) return <NotFound />;
  return <LegalView key={doc.slug} doc={doc} />;
}
