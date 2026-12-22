import { BooksIcon, PackageIcon, ReceiptIcon } from '@phosphor-icons/react';
import { motion, useReducedMotion } from 'motion/react';
import { useEffect } from 'react';
import { Navigate, useNavigate, useSearchParams } from 'react-router';
import SignIn from '../components/SignIn';
import { safeNext, useAuth } from '../lib/auth';
import { EASE, Words } from '../lib/motion';

const WHAT = [
  { icon: BooksIcon, title: 'Your courses in one place', body: 'Drive folders and PDF copies for every course you bought, with the validity date.' },
  { icon: PackageIcon, title: 'Parcel tracking', body: 'Every step of your printed notes or books, from packed to delivered.' },
  { icon: ReceiptIcon, title: 'Orders and receipts', body: 'Order numbers and amounts, ready when you need to quote them.' },
];

export default function SignInPage() {
  const auth = useAuth();
  const nav = useNavigate();
  const reduce = useReducedMotion();
  const [params] = useSearchParams();
  const next = safeNext(params.get('next'));

  useEffect(() => {
    const t = document.title;
    document.title = 'Sign in · Prof. Rahul Malkan';
    return () => { document.title = t; };
  }, []);

  if (auth.status === 'in') return <Navigate to={next} replace />;

  return (
    <section className="wrap grid gap-12 pb-24 pt-10 lg:grid-cols-[1.1fr_1fr] lg:items-start lg:gap-20 lg:pb-32 lg:pt-16">
      <div className="flex flex-col gap-8 lg:pt-6">
        <h1 className="d text-[clamp(48px,7vw,104px)]"><Words text="Your courses," /> <span className="text-brand"><Words text="one sign in away." delay={0.12} /></span></h1>
        <p className="max-w-[46ch] text-[19px] leading-relaxed text-ink-2">Sign in with the email you used at checkout. Earlier orders on that email show up on their own.</p>
        <ul className="hidden max-w-[560px] flex-col gap-5 border-t border-line pt-8 lg:flex">
          {WHAT.map((w, i) => (
            <motion.li key={w.title} className="flex items-start gap-4" initial={reduce ? false : { opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.35 + i * 0.08, duration: 0.7, ease: EASE }}>
              <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-brand text-white"><w.icon size={20} weight="bold" /></span>
              <div>
                <div className="text-[17px] font-bold">{w.title}</div>
                <p className="text-[15.5px] leading-relaxed text-ink-2">{w.body}</p>
              </div>
            </motion.li>
          ))}
        </ul>
      </div>
      <motion.div
        initial={reduce ? false : { opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15, duration: 0.8, ease: EASE }}
        className="rounded-[28px] bg-card p-6 ring-1 ring-line-2 shadow-[0_50px_80px_-50px_rgba(11,79,94,.45)] sm:p-9"
      >
        <SignIn onDone={() => nav(next, { replace: true })} />
      </motion.div>
    </section>
  );
}
