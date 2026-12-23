import { DownloadSimpleIcon, FlagCheckeredIcon, PlusIcon } from '@phosphor-icons/react';
import { AnimatePresence, motion } from 'motion/react';
import { useState } from 'react';
import { Link, useParams } from 'react-router';
import { CourseCard, kindLabel } from '../components/Bits';
import Checkout from '../components/Checkout';
import { CoursePoster } from '../components/CoursePoster';
import { CONTACT, COURSES, FREE, bySlug, inr, priceLabel, sellsHere, withGst } from '../data/catalog';
import { Arrow, ArrowUR, EASE, Magnetic, Reveal, Words } from '../lib/motion';
import NotFound from './NotFound';

export default function CourseDetail() {
  const { slug } = useParams();
  const c = bySlug(slug);
  const [mode, setMode] = useState(0);
  const [open, setOpen] = useState(0);
  const [buying, setBuying] = useState(false);
  if (!c) return <NotFound />;

  const external = c.buy.startsWith('http');
  const notes = FREE.filter((f) => f.exam === c.exam && f.type !== 'Group').slice(0, 4);
  const related = COURSES.filter((x) => x.exam === c.exam && x.slug !== c.slug && x.kind !== 'book' && !x.slug.endsWith('-4m')).slice(0, 3);
  const cta = c.kind === 'platform' ? (c.status === 'Coming soon' ? 'Tell me when it opens' : 'Go to RM Atom') : c.kind === 'book' ? 'Buy this book' : c.kind === 'live' ? 'Reserve a seat' : 'Enrol now';
  const cfa = c.exam === 'CFA' && c.kind === 'platform' && !!c.price;
  const exact = c.kind === 'platform' ? undefined : c.modePrice ? c.modePrice[mode] : c.price && !c.price[1] ? c.price[0] : undefined;
  const price = c.modePrice ? inr(c.modePrice[mode]) : c.price ? (c.price[1] ? `${inr(c.price[0])} to ${inr(c.price[1])}` : inr(c.price[0])) : priceLabel(c);
  const mrp = c.modeMrp ? c.modeMrp[mode] : c.mrp;

  return (
    <>
      <section className="relative overflow-hidden">
        <div className="wrap relative grid gap-12 pb-20 pt-10 lg:grid-cols-[1.5fr_1fr] lg:pb-28">
          <div className="flex min-w-0 flex-col gap-6">
            <nav aria-label="Breadcrumb" className="flex flex-wrap gap-2 text-[14px] text-ink-3">
              <Link className="ul" to="/courses">Courses</Link>/<Link className="ul" to={`/courses?exam=${encodeURIComponent(c.exam)}`}>{c.exam}</Link>
            </nav>
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15, duration: 0.9, ease: EASE }}>
              <CoursePoster c={c} size="hero" className="overflow-hidden rounded-[20px]" />
            </motion.div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="tag">{kindLabel(c)}</span>
              {c.off && <span className="tag brand">{c.off}</span>}
              {c.status && c.kind !== 'book' && <span className="tag brand flex items-center gap-2">{c.kind === 'live' && <span className="live" />}{c.status}</span>}
            </div>
            <h1 className="d text-[clamp(44px,6.2vw,96px)]"><Words text={c.title} stagger={0.05} /></h1>
            <motion.p className="max-w-[56ch] text-[20px] leading-relaxed text-ink-2" initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4, duration: 0.8, ease: EASE }}>{c.blurb}</motion.p>
            {c.facts && (
              <motion.dl className="grid max-w-[760px] grid-cols-2 gap-3 sm:grid-cols-4" initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.55, duration: 0.8, ease: EASE }}>
                {[...c.facts, ['Faculty', 'Prof. Rahul Malkan'] as [string, string]].slice(0, 4).map(([k, v]) => (
                  <div key={k} className="flex flex-col gap-1 rounded-[20px] bg-card p-4 ring-1 ring-line">
                    <dt className="text-[13px] font-bold text-ink-3">{k}</dt>
                    <dd className="m-0 font-bold">{v}</dd>
                  </div>
                ))}
              </motion.dl>
            )}
          </div>

          <motion.aside initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3, duration: 0.9, ease: EASE }} className="lg:sticky lg:top-28 lg:self-start">
            <div className="overflow-hidden rounded-[28px] bg-card ring-1 ring-line-2 shadow-[0_50px_80px_-40px_rgba(12,12,16,.45)]">
              <div className="flex flex-col gap-5 p-6">
                {c.modes && (
                  <div className="flex flex-col gap-2">
                    <span className="text-[13px] font-bold text-ink-3">{c.modePrice ? 'Plan' : 'Mode'}</span>
                    <div className="grid grid-cols-2 gap-2">
                      {c.modes.map((m, i) => (
                        <button key={m} aria-pressed={mode === i} onClick={() => setMode(i)} className={`rounded-[16px] px-3 py-2.5 text-left text-[13.5px] font-semibold leading-tight ring-1 transition-colors ${mode === i ? 'bg-ink text-white ring-ink' : 'ring-line-2 hover:ring-ink-3'}`}>{m}</button>
                      ))}
                    </div>
                  </div>
                )}
                <div className="flex items-end justify-between gap-4 border-t border-line pt-4">
                  <span className="text-[13px] font-bold text-ink-3">Price<span className="block font-medium">excluding GST</span></span>
                  <span className="text-right">
                    <span className="d num block text-[30px] tracking-[-.02em]">{price}</span>
                    {mrp && <span className="num text-[14px] text-ink-3 line-through">{inr(mrp)}</span>}
                  </span>
                </div>
                {exact !== undefined && <p className="-mt-2 text-[13.5px] text-ink-3"><b className="num text-ink-2">{inr(withGst(exact))}</b> with 18% GST{c.modes ? <> for <b className="text-ink-2">{c.modes[mode]}</b></> : null}.</p>}
                {c.modeNote && <p className="-mt-2 text-[14px] leading-relaxed text-ink-2">{c.modeNote[mode]}</p>}
                <Magnetic strength={0.15} className="flex w-full">
                  {sellsHere(c)
                    ? <button type="button" className="btn w-full !min-h-[58px] !text-[17px]" onClick={() => setBuying(true)}>{cta} <Arrow /></button>
                    : external
                    ? <a className="btn w-full !min-h-[58px] !text-[17px]" href={c.buy} target="_blank" rel="noopener">{cta} <ArrowUR /></a>
                    : <Link className="btn w-full !min-h-[58px] !text-[17px]" to={`${c.buy}?topic=${encodeURIComponent(c.title)}`}>{cta} <Arrow /></Link>}
                </Magnetic>
                {cfa && <p className="-mt-1 text-center text-[14px] text-ink-3">Starts with a 7-day free trial on RM Atom, our study platform. No card needed.</p>}
                {notes.length > 0 && <Link className="btn ghost w-full" to="/free-material">Get free notes</Link>}
                <p className="text-[14px] leading-relaxed text-ink-3">Questions first? Call <a className="ul font-bold text-ink" href={CONTACT.tel}>{CONTACT.phone}</a> or <a className="ul font-bold text-ink" href={CONTACT.whatsapp} target="_blank" rel="noopener">WhatsApp us</a>.</p>
              </div>
            </div>
          </motion.aside>
          {sellsHere(c) && <Checkout slug={c.slug} variantIndex={c.modes ? mode : 0} open={buying} onClose={() => setBuying(false)} />}
        </div>
      </section>

      {c.units && (
        <section className="bg-paper-2 py-[clamp(72px,10vw,128px)]">
          <div className="wrap flex flex-col gap-14">
            <h2 className="d text-[clamp(38px,4.8vw,68px)]"><Words inView text={c.exam === 'CFA' ? 'Topic by topic,' : 'Unit by unit,'} /> <span className="text-brand"><Words inView text="then exam day." delay={0.15} /></span></h2>

            <div className="no-scrollbar -mx-[clamp(20px,4vw,48px)] overflow-x-auto px-[clamp(20px,4vw,48px)]">
              <div className="relative flex min-w-[720px] items-start justify-between pt-2">
                <motion.div className="absolute left-[55px] right-[55px] top-[24px] h-[2px] origin-left bg-brand" initial={{ scaleX: 0 }} whileInView={{ scaleX: 1 }} viewport={{ once: true }} transition={{ duration: 1.6, ease: EASE }} />
                {[...c.units.map((u) => u.title), 'Exam day'].map((t, i, a) => {
                  const last = i === a.length - 1;
                  return (
                    <motion.button
                      key={t} onClick={() => !last && setOpen(i)}
                      initial={{ opacity: 0, y: 10 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: 0.2 + i * 0.12, duration: 0.6, ease: EASE }}
                      className="relative flex w-[110px] flex-col items-center gap-3 text-center"
                    >
                      <span className={`num grid h-12 w-12 place-items-center rounded-full text-[14px] font-bold transition-colors ${last ? 'bg-ink text-white' : open === i ? 'bg-brand text-white' : 'bg-paper-2 text-brand ring-2 ring-brand'}`}>{last ? <FlagCheckeredIcon size={20} weight="fill" /> : i + 1}</span>
                      <span className="text-[14px] font-semibold leading-tight text-ink-2">{t}</span>
                    </motion.button>
                  );
                })}
              </div>
            </div>

            <div className="grid gap-10 lg:grid-cols-[1.6fr_1fr]">
              <div className="flex flex-col gap-3">
                {c.units.map((u, i) => {
                  const on = open === i;
                  return (
                    <div key={u.title} className={`overflow-hidden rounded-[28px] transition-colors ${on ? 'bg-card' : 'bg-paper hover:bg-card'}`}>
                      <button aria-expanded={on} onClick={() => setOpen(on ? -1 : i)} className="flex min-h-[76px] w-full items-center gap-5 px-6 py-4 text-left">
                        <span className="num w-7 text-[15px] font-bold text-brand">{i + 1}</span>
                        <span className="d flex-1 text-[22px] tracking-[-.015em] md:text-[26px]">{u.title}</span>
                        <span className={`grid h-10 w-10 shrink-0 place-items-center rounded-full transition-all duration-500 ${on ? 'rotate-45 bg-brand text-white' : 'bg-ink/[.06]'}`} aria-hidden="true"><PlusIcon size={16} weight="bold" /></span>
                      </button>
                      <AnimatePresence initial={false}>
                        {on && (
                          <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.45, ease: EASE }}>
                            <p className="max-w-[62ch] px-6 pb-7 pl-[72px] text-[17px] leading-relaxed text-ink-2">{u.body}</p>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>
                  );
                })}
                <p className="px-2 pt-2 text-[14px] text-ink-3">{c.exam === 'CFA' ? 'Topics follow the CFA® Level I curriculum.' : 'Units follow the ICAI study material for the current scheme.'}</p>
              </div>

              <div className="flex flex-col gap-5">
                <Reveal className="relative overflow-hidden rounded-[28px] bg-brand p-7 text-white">
                  <img src="/rm-point.webp" alt="" loading="lazy" className="absolute bottom-0 right-0 h-[88%] w-auto" />
                  <div className="relative max-w-[62%]">
                    <div className="d text-[30px] leading-[1]">Prof. Rahul Malkan</div>
                    <p className="mt-4 font-medium leading-relaxed text-white/80">Two decades teaching CA and finance students. Visiting faculty at ICAI study centres in Mumbai.</p>
                    <Link to="/about" className="ul mt-5 inline-flex items-center gap-1 font-bold">Read his story <Arrow size={15} className="" /></Link>
                  </div>
                </Reveal>
                {notes.length > 0 && (
                  <Reveal className="rounded-[28px] bg-card p-6 ring-1 ring-line">
                    <div className="text-[15px] font-bold text-ink-3">Free for {c.exam}</div>
                    <div className="mt-2 flex flex-col">
                      {notes.map((n) => (
                        <a key={n.href} href={n.href} target="_blank" rel="noopener" className="group flex items-center justify-between gap-3 py-3 font-semibold no-underline hover:text-brand">
                          {n.title}<DownloadSimpleIcon size={18} weight="bold" className="shrink-0 text-brand transition-transform group-hover:translate-y-0.5" />
                        </a>
                      ))}
                    </div>
                  </Reveal>
                )}
              </div>
            </div>
          </div>
        </section>
      )}

      {related.length > 0 && (
        <section className="py-[clamp(72px,10vw,128px)]">
          <div className="wrap flex flex-col gap-10">
            <h2 className="d text-[clamp(34px,4.2vw,60px)]">Pairs well with</h2>
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {related.map((r, i) => <Reveal key={r.slug} delay={i * 0.06}><CourseCard c={r} /></Reveal>)}
            </div>
          </div>
        </section>
      )}
    </>
  );
}
