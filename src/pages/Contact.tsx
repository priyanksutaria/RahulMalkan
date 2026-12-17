import { ClockIcon, EnvelopeSimpleIcon, FacebookLogoIcon, InstagramLogoIcon, MapPinIcon, PhoneIcon, TelegramLogoIcon, WhatsappLogoIcon, YoutubeLogoIcon } from '@phosphor-icons/react';
import { useState } from 'react';
import { useSearchParams } from 'react-router';
import { PageHero } from '../components/Bits';
import { CONTACT, SOCIAL, TELEGRAM } from '../data/catalog';
import { ArrowUR, Reveal } from '../lib/motion';

/** Builds a WhatsApp message from the form; nothing is stored on our side. */
export function EnquiryForm({ defaultTopic = 'CA Final', options = ['CFA', 'CA Final', 'CA Inter', 'CA Foundation', 'FRM', 'Not sure'] }: { defaultTopic?: string; options?: string[] }) {
  const [topic, setTopic] = useState(options.includes(defaultTopic) ? defaultTopic : options[0]);
  const [name, setName] = useState('');
  const [attempt, setAttempt] = useState('');
  const [msg, setMsg] = useState('');

  const send = (e: React.FormEvent) => {
    e.preventDefault();
    const text = [`Hi, I'm ${name || 'a student'}.`, `I'm interested in: ${topic}.`, attempt && `My attempt: ${attempt}.`, msg].filter(Boolean).join('\n');
    window.open(`${CONTACT.whatsapp}?text=${encodeURIComponent(text)}`, '_blank', 'noopener');
  };

  const inp = 'h-[52px] w-full rounded-[16px] bg-paper px-4 text-[16px] font-medium text-ink outline-none ring-1 ring-line-2 transition-shadow placeholder:text-ink-3 focus:ring-2 focus:ring-brand';
  return (
    <form onSubmit={send} className="flex flex-col gap-5 rounded-[28px] bg-card p-6 ring-1 ring-line md:p-8">
      <div className="d text-[32px]">Enquire now</div>
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="flex flex-col gap-2 text-[14.5px] font-bold text-ink-2">Your name<input className={inp} value={name} onChange={(e) => setName(e.target.value)} placeholder="Full name" autoComplete="name" /></label>
        <label className="flex flex-col gap-2 text-[14.5px] font-bold text-ink-2">Attempt<input className={inp} value={attempt} onChange={(e) => setAttempt(e.target.value)} placeholder="e.g. May 2027" /></label>
      </div>
      <fieldset className="flex flex-col gap-2.5">
        <legend className="mb-2.5 text-[14.5px] font-bold text-ink-2">I'm interested in</legend>
        <div className="flex flex-wrap gap-2">
          {options.map((o) => <button type="button" key={o} className="chip" aria-pressed={topic === o} onClick={() => setTopic(o)}>{o}</button>)}
        </div>
      </fieldset>
      <label className="flex flex-col gap-2 text-[14.5px] font-bold text-ink-2">Message<textarea className={`${inp} h-auto min-h-[120px] resize-y py-3.5`} value={msg} onChange={(e) => setMsg(e.target.value)} placeholder="Any question, or the course you're comparing" /></label>
      <button className="btn !min-h-[58px] !text-[17px]" type="submit"><WhatsappLogoIcon size={20} weight="fill" />WhatsApp us</button>
      <p className="-mt-1 text-[14px] text-ink-3">Opens WhatsApp with your message filled in. Prefer email? <a className="ul font-bold text-ink" href={`mailto:${CONTACT.email}`}>{CONTACT.email}</a></p>
    </form>
  );
}

export default function Contact() {
  const [sp] = useSearchParams();
  const topic = sp.get('topic') ?? '';
  const rows: [typeof PhoneIcon, string, React.ReactNode][] = [
    [PhoneIcon, 'Phone', <a className="ul" href={CONTACT.tel}>{CONTACT.phone}</a>],
    [WhatsappLogoIcon, 'WhatsApp', <a className="ul" href={CONTACT.whatsapp} target="_blank" rel="noopener">Message us any time</a>],
    [EnvelopeSimpleIcon, 'Email', <a className="ul" href={`mailto:${CONTACT.email}`}>{CONTACT.email}</a>],
    [ClockIcon, 'Hours', CONTACT.hours],
  ];
  const socials: [typeof PhoneIcon, string, string][] = [
    [YoutubeLogoIcon, 'YouTube', SOCIAL.youtube], [InstagramLogoIcon, 'Instagram', SOCIAL.instagram], [FacebookLogoIcon, 'Facebook', SOCIAL.facebook],
    ...TELEGRAM.slice(0, 2).map((t) => [TelegramLogoIcon, t.label.replace(' group', ''), t.href] as [typeof PhoneIcon, string, string]),
  ];
  return (
    <>
      <PageHero title="Talk to us." accent="Then decide.">
        <p className="max-w-[48ch] text-[19px] leading-relaxed text-ink-2">Not sure which course fits your attempt? Ask first. We will help you pick the right one.</p>
      </PageHero>
      <section className="pb-[clamp(64px,9vw,120px)]">
        <div className="wrap grid gap-5 lg:grid-cols-[1fr_1.15fr]">
          <div className="flex flex-col gap-5">
            <div className="grid gap-3 sm:grid-cols-2">
              {rows.map(([I, k, v], i) => (
                <Reveal key={k} delay={i * 0.05} className="flex flex-col gap-4 rounded-[28px] bg-card p-6 ring-1 ring-line">
                  <span className="grid h-11 w-11 place-items-center rounded-full bg-brand/10 text-brand"><I size={20} weight="bold" /></span>
                  <div>
                    <div className="text-[14px] font-bold text-ink-3">{k}</div>
                    <div className="mt-1 break-words text-[18px] font-bold leading-snug">{v}</div>
                  </div>
                </Reveal>
              ))}
            </div>
            <Reveal delay={0.2}>
              <a href={CONTACT.maps} target="_blank" rel="noopener" className="group relative flex flex-col gap-4 overflow-hidden rounded-[28px] bg-brand p-7 text-white no-underline">
                <MapPinIcon size={32} weight="fill" />
                <div className="d text-[30px] leading-none">The Kandivali classroom</div>
                <p className="max-w-[44ch] font-medium leading-relaxed text-white/80">{CONTACT.address}</p>
                <span className="flex items-center gap-2 font-bold">Open in Google Maps <ArrowUR /></span>
              </a>
            </Reveal>
            <div className="flex flex-wrap gap-2">
              {socials.map(([I, l, h]) => <a key={h} className="btn ghost s" href={h} target="_blank" rel="noopener"><I size={18} weight="fill" />{l}</a>)}
            </div>
          </div>
          <Reveal delay={0.1}>
            <EnquiryForm defaultTopic={topic.includes('FRM') ? 'FRM' : 'CA Final'} />
          </Reveal>
        </div>
      </section>
    </>
  );
}
