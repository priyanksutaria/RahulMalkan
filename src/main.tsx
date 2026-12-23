import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router';
import App from './App';
import { AuthProvider } from './lib/auth';
import './styles.css';

// After a deploy, a tab still running the old build asks for page files that no
// longer exist (404) and the page goes blank. Reload once to pick up the new build.
// The timestamp stops a reload loop if the file is missing for another reason.
window.addEventListener('vite:preloadError', (event) => {
  const KEY = 'rm-reloaded-at';
  const last = Number(sessionStorage.getItem(KEY) || 0);
  if (Date.now() - last < 60_000) return; // already tried in the last minute: let the error show
  event.preventDefault();
  sessionStorage.setItem(KEY, String(Date.now()));
  window.location.reload();
});

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <BrowserRouter>
      <AuthProvider>
        <App />
      </AuthProvider>
    </BrowserRouter>
  </StrictMode>,
);
