import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import { AnimatePresence, motion } from 'motion/react';
import { Suspense, lazy, useEffect } from 'react';
import { Navigate, Route, Routes, useLocation } from 'react-router';
import { CommandKProvider } from './components/CommandK';
import Footer from './components/Footer';
import Nav from './components/Nav';
import Preloader from './components/Preloader';
import SeoHead from './components/SeoHead';
import About from './pages/About';
import Contact from './pages/Contact';
import CourseDetail from './pages/CourseDetail';
import Courses from './pages/Courses';
import Free from './pages/Free';
import Home from './pages/Home';
import Legal from './pages/Legal';
import Live from './pages/Live';
import NotFound from './pages/NotFound';
import SignInPage from './pages/SignInPage';

gsap.registerPlugin(ScrollTrigger);

const Admin = lazy(() => import('./pages/Admin'));
const Account = lazy(() => import('./pages/Account'));

/** Holds the page height while the account bundle loads, so the footer does not jump up. */
const PageHold = () => <div className="min-h-[70dvh]" aria-busy="true" />;

let lenis: Lenis | null = null;
const IO = [0.76, 0, 0.24, 1] as const;

function useSmoothScroll() {
  useEffect(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    lenis = new Lenis({ lerp: 0.1, wheelMultiplier: 1 });
    lenis.on('scroll', ScrollTrigger.update);
    const tick = (t: number) => lenis?.raf(t * 1000);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);
    return () => { gsap.ticker.remove(tick); lenis?.destroy(); lenis = null; };
  }, []);
}

const toTop = () => {
  lenis ? lenis.scrollTo(0, { immediate: true, force: true }) : window.scrollTo(0, 0);
  requestAnimationFrame(() => ScrollTrigger.refresh());
};

/** Cobalt sheet that covers the old page from below, then lifts off the new one. */
function Curtain() {
  return (
    <motion.div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[90] bg-brand"
      initial={{ y: '0%' }}
      animate={{ y: '-101%', transition: { duration: 0.7, ease: IO, delay: 0.05 } }}
      exit={{ y: ['101%', '0%'], transition: { duration: 0.55, ease: IO } }}
    />
  );
}

export default function App() {
  useSmoothScroll();
  const loc = useLocation();

  useEffect(() => {
    if (!loc.hash) return;
    document.querySelector(loc.hash)?.scrollIntoView();
  }, [loc.hash]);

  if (loc.pathname.startsWith('/admin')) return <Suspense fallback={null}><Admin /></Suspense>;

  return (
    <CommandKProvider>
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[200] focus:rounded-lg focus:bg-white focus:p-3">Skip to content</a>
      <SeoHead />
      <Preloader />
      <Nav />
      <AnimatePresence mode="wait" onExitComplete={toTop}>
        <motion.main id="main" key={loc.pathname} exit={{ opacity: 1 }}>
          <Curtain />
          <Routes location={loc}>
            <Route path="/" element={<Home />} />
            <Route path="/courses" element={<Courses />} />
            <Route path="/courses/:slug" element={<CourseDetail />} />
            <Route path="/live" element={<Live />} />
            <Route path="/free-material" element={<Free />} />
            <Route path="/free" element={<Navigate to="/free-material" replace />} />
            <Route path="/about" element={<About />} />
            <Route path="/contact" element={<Contact />} />
            <Route path="/legal/:slug" element={<Legal />} />
            <Route path="/signin" element={<SignInPage />} />
            <Route path="/account" element={<Suspense fallback={<PageHold />}><Account /></Suspense>} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </motion.main>
      </AnimatePresence>
      <Footer />
    </CommandKProvider>
  );
}
