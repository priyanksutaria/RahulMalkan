// Search and share metadata for every page: title, description, canonical URL,
// share image and schema.org data. One source for two readers:
//   - src/components/SeoHead.tsx sets the <head> as the visitor moves around the app
//   - scripts/seo-build.mjs writes a page with the right <head> for every route at
//     build time, plus sitemap.xml, so crawlers and link previews (WhatsApp,
//     LinkedIn, X) see it without running JavaScript.
// Copy rules: no em or en dashes, never "CFA charterholder" or "Malkan, CFA".
import { CONTACT, COURSES, type Course, SOCIAL, bySlug, sellsHere, withGst } from './catalog';
import { LEGAL_PAGES, legalBySlug } from './legal';

export const SITE = 'https://rahulmalkan.com';
const BRAND = 'Prof. Rahul Malkan';
const DEFAULT_IMAGE = '/og.jpg'; // 1200x630

export type Seo = {
  path: string; // canonical path, no trailing slash ('/' for home)
  title: string;
  description: string;
  image: string; // site path or absolute URL
  noindex?: boolean;
  jsonLd?: object[];
  /** sitemap only: how often it changes and its weight */
  changefreq?: 'weekly' | 'monthly' | 'yearly';
  priority?: number;
};

export const abs = (p: string) => (p.startsWith('http') ? p : SITE + (p === '/' ? '' : p));
const plain = (t: string) => t.replace(/\s*·\s*/g, ' ');

const ORG_ID = `${SITE}/#org`;
const PERSON_ID = `${SITE}/#rahul-malkan`;

const ORG = {
  '@type': 'EducationalOrganization',
  '@id': ORG_ID,
  name: BRAND,
  url: SITE,
  logo: `${SITE}/apple-touch-icon.png`,
  image: `${SITE}${DEFAULT_IMAGE}`,
  email: CONTACT.email,
  telephone: CONTACT.phone.replace(/\s/g, ''),
  address: {
    '@type': 'PostalAddress',
    streetAddress: '215, Ghanshyam Enclave, New Link Road, opp. Lalji Pada Police Chowki, Kandivali (W)',
    addressLocality: 'Mumbai',
    addressRegion: 'Maharashtra',
    postalCode: '400067',
    addressCountry: 'IN',
  },
  sameAs: [SOCIAL.youtube, SOCIAL.instagram, SOCIAL.facebook],
  founder: { '@id': PERSON_ID },
};

const PERSON = {
  '@type': 'Person',
  '@id': PERSON_ID,
  name: 'Rahul Malkan',
  honorificPrefix: 'Prof.',
  jobTitle: 'CA and CFA® faculty',
  url: `${SITE}/about`,
  image: `${SITE}/rm-present.webp`,
  worksFor: { '@id': ORG_ID },
  knowsAbout: ['CA Final Financial Reporting', 'CA Final Advanced Financial Management', 'CA Inter Advanced Accounting', 'CA Inter FM and SM', 'CFA® Level I'],
  sameAs: [SOCIAL.youtube, SOCIAL.instagram, SOCIAL.facebook],
};

const crumbs = (items: [string, string][]) => ({
  '@type': 'BreadcrumbList',
  itemListElement: items.map(([name, path], i) => ({ '@type': 'ListItem', position: i + 1, name, item: abs(path) })),
});

function courseTitle(c: Course) {
  const t = plain(c.title);
  if (c.kind === 'live') return t;
  if (c.kind === 'book') return /book|compiler/i.test(t) ? t : `${t} book`;
  if (c.kind === 'platform') return `${t} on RM Atom`;
  return /lecture|course|pack/i.test(t) ? t : `${t} video lectures`;
}

function courseDescription(c: Course) {
  const price = c.status === 'Free' ? ' Free.' : c.price ? ` From ₹${withGst(c.price[0]).toLocaleString('en-IN')} including GST.` : '';
  return `${c.blurb}${price}`;
}

function courseLd(c: Course, path: string) {
  const url = abs(path);
  const image = abs(`/covers/${c.slug}.jpg`);
  const offer = c.price && c.status !== 'Free'
    ? {
      '@type': 'Offer',
      price: withGst(c.price[0]),
      priceCurrency: 'INR',
      availability: c.status === 'Coming soon' ? 'https://schema.org/PreOrder' : 'https://schema.org/InStock',
      url: sellsHere(c) ? url : c.buy.startsWith('http') ? c.buy : url,
      category: 'Paid',
    }
    : undefined;
  if (c.kind === 'book') {
    return {
      '@type': 'Product',
      name: plain(c.title),
      description: c.blurb,
      image,
      url,
      brand: { '@id': ORG_ID },
      ...(offer ? { offers: offer } : {}),
    };
  }
  return {
    '@type': 'Course',
    name: plain(c.title),
    description: c.blurb,
    url,
    image,
    provider: { '@id': ORG_ID },
    instructor: { '@id': PERSON_ID },
    ...(c.units?.length ? { syllabusSections: c.units.map((u) => ({ '@type': 'Syllabus', name: u.title, description: u.body })) } : {}),
    ...(offer ? { offers: offer } : {}),
    hasCourseInstance: {
      '@type': 'CourseInstance',
      courseMode: c.kind === 'live' ? 'Blended' : 'Online',
      ...(c.kind === 'live' ? { location: { '@id': ORG_ID } } : {}),
      instructor: { '@id': PERSON_ID },
    },
  };
}

/** Pages with fixed metadata. */
const PAGES: Record<string, Omit<Seo, 'path'>> = {
  '/': {
    title: `${BRAND} · CA Final FR, AFM, CA Inter and CFA® classes, Mumbai`,
    description: 'Video lectures, live batches and books for CA Final Financial Reporting and AFM, CA Inter Advanced Accounting and FM & SM, CA Foundation and CFA® Level I, from Prof. Rahul Malkan, Mumbai.',
    image: DEFAULT_IMAGE,
    changefreq: 'weekly', priority: 1,
    jsonLd: [ORG, PERSON, { '@type': 'WebSite', '@id': `${SITE}/#site`, url: SITE, name: BRAND, publisher: { '@id': ORG_ID }, inLanguage: 'en-IN' }],
  },
  '/courses': {
    title: `CA Final, CA Inter, CA Foundation and CFA® courses | ${BRAND}`,
    description: 'Every course, live batch and book in one place: CA Final FR and AFM, CA Inter Advanced Accounting and FM & SM, CA Foundation Accounting and CFA® Level I. Prices and modes on each course page.',
    image: '/covers/ca-final-fr.jpg',
    changefreq: 'weekly', priority: 0.9,
    jsonLd: [crumbs([['Home', '/'], ['Courses', '/courses']])],
  },
  '/live': {
    title: `Live batches in Kandivali, Mumbai and online | ${BRAND}`,
    description: 'Live CA batches with Prof. Rahul Malkan, in the Kandivali classroom and live online at the same time. See start dates, timings and fees, and reserve a seat.',
    image: DEFAULT_IMAGE,
    changefreq: 'weekly', priority: 0.8,
    jsonLd: [crumbs([['Home', '/'], ['Live batches', '/live']])],
  },
  '/free-material': {
    title: `Free CA notes, text books and revision lectures | ${BRAND}`,
    description: 'Free PDF text books and compilers for CA Final FR and AFM, CA Inter and CA Foundation, free revision lectures on YouTube, and a free study drive for CFA®, FRM, ACCA, US CMA and NISM. No sign-up.',
    image: DEFAULT_IMAGE,
    changefreq: 'weekly', priority: 0.9,
    jsonLd: [crumbs([['Home', '/'], ['Free material', '/free-material']])],
  },
  '/about': {
    title: `About Prof. Rahul Malkan | CA Final FR and AFM faculty, Mumbai`,
    description: 'For over twenty years Prof. Rahul Malkan has taught CA and CFA® students the way the paper is set: concept first, then the question, then the marks.',
    image: DEFAULT_IMAGE,
    changefreq: 'monthly', priority: 0.7,
    jsonLd: [PERSON, crumbs([['Home', '/'], ['About', '/about']])],
  },
  '/contact': {
    title: `Contact | ${BRAND}, Kandivali West, Mumbai`,
    description: `Call or WhatsApp ${CONTACT.phone}, email ${CONTACT.email}, or visit Ghanshyam Enclave, Kandivali (W), Mumbai 400067. ${CONTACT.hours}.`,
    image: DEFAULT_IMAGE,
    changefreq: 'yearly', priority: 0.6,
    jsonLd: [ORG, crumbs([['Home', '/'], ['Contact', '/contact']])],
  },
  '/signin': { title: `Sign in | ${BRAND}`, description: 'Sign in with a code sent to your email to see your courses and orders.', image: DEFAULT_IMAGE, noindex: true },
  '/account': { title: `My courses | ${BRAND}`, description: 'Your courses, orders and delivery tracking.', image: DEFAULT_IMAGE, noindex: true },
};

const NOT_FOUND: Omit<Seo, 'path'> = {
  title: `Page not found | ${BRAND}`,
  description: 'This page does not exist. See every course, or the free material.',
  image: DEFAULT_IMAGE,
  noindex: true,
};

/** Metadata for a path as the app routes it. Unknown paths get a noindex 404 entry. */
export function seoFor(pathname: string): Seo {
  const path = pathname.length > 1 ? pathname.replace(/\/+$/, '') : '/';
  const page = PAGES[path];
  if (page) return { path, ...page };

  const course = path.match(/^\/courses\/([^/]+)$/);
  const c = course ? bySlug(course[1]) : undefined;
  if (c) {
    return {
      path,
      title: `${courseTitle(c)} | ${BRAND}`,
      description: courseDescription(c),
      image: `/covers/${c.slug}.jpg`,
      changefreq: 'weekly',
      priority: c.kind === 'video' || c.kind === 'live' ? 0.8 : 0.7,
      jsonLd: [courseLd(c, path), crumbs([['Home', '/'], ['Courses', '/courses'], [plain(c.title), path]])],
    };
  }

  const legal = path.match(/^\/legal\/([^/]+)$/);
  const doc = legal ? legalBySlug(legal[1]) : undefined;
  if (doc) {
    return {
      path,
      title: `${doc.title} | ${BRAND}`,
      description: doc.intro.length > 200 ? `${doc.intro.slice(0, doc.intro.lastIndexOf(' ', 197))}...` : doc.intro,
      image: DEFAULT_IMAGE,
      changefreq: 'yearly', priority: 0.3,
    };
  }

  return { path, ...NOT_FOUND };
}

/** Every page that should be in search, in sitemap order. */
export function indexablePaths(): string[] {
  return [
    ...Object.keys(PAGES).filter((p) => !PAGES[p].noindex),
    ...COURSES.map((c) => `/courses/${c.slug}`),
    ...LEGAL_PAGES.map((l) => `/legal/${l.slug}`),
  ];
}

/** Routes that get their own prerendered <head>: the indexable ones plus the noindex app pages. */
export function prerenderPaths(): string[] {
  return [...indexablePaths(), ...Object.keys(PAGES).filter((p) => PAGES[p].noindex)];
}

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

/** The <head> tags for a page, as HTML. SeoHead.tsx keeps the same tags in step at runtime. */
export function headTags(s: Seo): string {
  const url = abs(s.path);
  const img = abs(s.image);
  const t = esc(s.title);
  const d = esc(s.description);
  const ld = s.jsonLd?.length
    ? `\n<script type="application/ld+json" id="ld-page">${JSON.stringify({ '@context': 'https://schema.org', '@graph': s.jsonLd }).replace(/</g, '\\u003c')}</script>`
    : '';
  return [
    `<title>${t}</title>`,
    `<meta name="description" content="${d}">`,
    `<meta name="robots" content="${s.noindex ? 'noindex, follow' : 'index, follow, max-image-preview:large'}">`,
    ...(s.noindex ? [] : [`<link rel="canonical" href="${url}">`]),
    `<meta property="og:type" content="${s.path.startsWith('/courses/') ? 'product' : 'website'}">`,
    `<meta property="og:site_name" content="${BRAND}">`,
    `<meta property="og:locale" content="en_IN">`,
    `<meta property="og:url" content="${url}">`,
    `<meta property="og:title" content="${t}">`,
    `<meta property="og:description" content="${d}">`,
    `<meta property="og:image" content="${img}">`,
    `<meta property="og:image:width" content="1200">`,
    `<meta property="og:image:height" content="630">`,
    `<meta name="twitter:card" content="summary_large_image">`,
    `<meta name="twitter:title" content="${t}">`,
    `<meta name="twitter:description" content="${d}">`,
    `<meta name="twitter:image" content="${img}">`,
  ].join('\n') + ld;
}
