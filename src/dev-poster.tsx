// Dev-only harness for CoursePoster, loaded by /poster-harness.html.
// Not imported by the app. Used by scripts/render-posters.cjs and for screenshots.
//   /poster-harness.html?slug=ca-final-fr&size=share   one poster, edge to edge
//   /poster-harness.html?slug=ca-final-fr&w=1100        hero at a set width
//   /poster-harness.html?all=1&size=card                every course
import { createRoot } from 'react-dom/client';
import { CoursePoster } from './components/CoursePoster';
import { COURSES, bySlug } from './data/catalog';
import './styles.css';

const q = new URLSearchParams(location.search);
const size = (q.get('size') ?? 'hero') as 'hero' | 'card' | 'share';
const width = q.get('w');
const list = q.get('all') ? COURSES : [bySlug(q.get('slug') ?? 'ca-final-fr') ?? COURSES[0]];

document.body.style.margin = '0';

function App() {
  return (
    <div style={{ display: 'grid', gap: size === 'share' ? 0 : 24, padding: size === 'share' ? 0 : 20, justifyContent: 'start' }}>
      {list.map((c) => (
        <div key={c.slug} data-slug={c.slug} style={{ width: size === 'share' ? 1200 : width ? `${width}px` : 'calc(100vw - 40px)' }}>
          <CoursePoster c={c} size={size} />
        </div>
      ))}
    </div>
  );
}

createRoot(document.getElementById('root')!).render(<App />);
