// The counter preloader plays once per browser session. Anything that animates
// in on first paint adds INTRO to its delay so it starts as the curtain lifts.
const seen = typeof sessionStorage !== 'undefined' && sessionStorage.getItem('rm-intro') === '1';
const reduce = typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches;
export const SHOW_PRELOADER = !seen && !reduce;
export let INTRO = SHOW_PRELOADER ? 1.75 : 0.35;
export const introDone = () => { INTRO = 0.35; try { sessionStorage.setItem('rm-intro', '1'); } catch { /* private mode */ } };
