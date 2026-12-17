import { Link } from 'react-router';
import { Arrow } from '../lib/motion';

export default function NotFound() {
  return (
    <section className="relative overflow-hidden">
      <div className="d pointer-events-none absolute -right-[4vw] top-1/2 -translate-y-1/2 select-none text-[38vw] leading-none text-ink/[.04]" aria-hidden="true">404</div>
      <div className="wrap relative flex min-h-[64vh] flex-col items-start justify-center gap-6 py-24">
        <h1 className="d text-[clamp(56px,9vw,140px)]">Off the <span className="text-brand">syllabus.</span></h1>
        <p className="max-w-[44ch] text-[19px] text-ink-2">This page doesn't exist, or it moved when the site was rebuilt.</p>
        <div className="flex flex-wrap gap-3"><Link className="btn" to="/">Back home <Arrow /></Link><Link className="btn ghost" to="/courses">Explore courses</Link></div>
      </div>
    </section>
  );
}
