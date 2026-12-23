import { useEffect } from 'react';
import { useLocation } from 'react-router';
import { abs, seoFor } from '../data/seo';

/**
 * Keeps <head> in step with the route: title, description, robots, canonical,
 * Open Graph, Twitter and the page's schema.org JSON-LD. The build writes the
 * same tags into each route's HTML (scripts/seo-build.mjs); this updates them
 * when the visitor moves around inside the app.
 */
function meta(attr: 'name' | 'property', key: string, content: string) {
  let el = document.head.querySelector<HTMLMetaElement>(`meta[${attr}="${key}"]`);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

export default function SeoHead() {
  const { pathname } = useLocation();
  useEffect(() => {
    const s = seoFor(pathname);
    const url = abs(s.path);
    const img = abs(s.image);
    document.title = s.title;
    meta('name', 'description', s.description);
    meta('name', 'robots', s.noindex ? 'noindex, follow' : 'index, follow, max-image-preview:large');
    meta('property', 'og:type', s.path.startsWith('/courses/') ? 'product' : 'website');
    meta('property', 'og:url', url);
    meta('property', 'og:title', s.title);
    meta('property', 'og:description', s.description);
    meta('property', 'og:image', img);
    meta('name', 'twitter:title', s.title);
    meta('name', 'twitter:description', s.description);
    meta('name', 'twitter:image', img);

    // Pages kept out of search (sign-in, account, not found) carry no canonical.
    let canon = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (s.noindex) {
      canon?.remove();
    } else {
      if (!canon) {
        canon = document.createElement('link');
        canon.rel = 'canonical';
        document.head.appendChild(canon);
      }
      canon.href = url;
    }

    let ld = document.getElementById('ld-page') as HTMLScriptElement | null;
    if (s.jsonLd?.length) {
      if (!ld) {
        ld = document.createElement('script');
        ld.type = 'application/ld+json';
        ld.id = 'ld-page';
        document.head.appendChild(ld);
      }
      ld.textContent = JSON.stringify({ '@context': 'https://schema.org', '@graph': s.jsonLd });
    } else {
      ld?.remove();
    }
  }, [pathname]);
  return null;
}
