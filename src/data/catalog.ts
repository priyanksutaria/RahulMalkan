// Every course, book and free file on the site. Prices and product links are
// taken from the live WooCommerce store (rahulmalkan.com, read 2026-12-15).
// Checkout still happens on the store: STORE is the only place to change if
// the shop moves to a subdomain when this site takes over the main domain.

export const STORE = 'https://rahulmalkan.com';
export const RM_ATOM = 'https://rmatom.com';

export const CONTACT = {
  phone: '+91 83690 95160',
  tel: 'tel:+918369095160',
  whatsapp: 'https://wa.me/918369095160',
  email: 'contact@rahulmalkan.com',
  address: '215, Ghanshyam Enclave, New Link Road, opp. Lalji Pada Police Chowki, Kandivali (W), Mumbai 400067',
  hours: 'Monday to Friday, 10am to 6pm',
  maps: 'https://maps.google.com/?q=Ghanshyam+Enclave+Kandivali+West+Mumbai+400067',
};

export const SOCIAL = {
  youtube: 'https://www.youtube.com/c/RahulMalkan',
  instagram: 'https://www.instagram.com/rahul_malkan_jhakkassrm/',
  facebook: 'https://www.facebook.com/p/Rahul-Malkan-100063725383842/',
};

export const TELEGRAM = [
  { label: 'CA Final group', href: 'https://t.me/joinchat/KY6RgkviCV4wYlreCOKupA' },
  { label: 'CA Inter group', href: 'https://t.me/joinchat/KY6RglOKWhoQ_RDB3nIU1g' },
  { label: 'Open group', href: 'https://t.me/joinchat/AAAAAFSFqB8IaD7MFZW-GQ' },
];

export type Exam = 'CA Final' | 'CA Inter' | 'CA Foundation' | 'CFA' | 'FRM' | 'NISM';
export type Kind = 'video' | 'live' | 'book' | 'platform';

export type Unit = { title: string; body: string };

export type Course = {
  slug: string;
  code: string; // ticker symbol
  exam: Exam;
  kind: Kind;
  title: string;
  subject: string;
  blurb: string;
  price?: [number, number?]; // from / to, rupees as the store shows them
  mrp?: number;
  off?: string;
  status?: 'Enrolling' | 'Coming soon' | 'Free';
  buy: string; // where the CTA goes
  facts?: [string, string][];
  modes?: string[];
  modePrice?: number[]; // when each mode has its own price
  modeMrp?: number[];
  modeNote?: string[]; // one line under the price for each mode
  units?: Unit[];
  hot?: boolean;
};

const p = (slug: string) => `${STORE}/courses/${slug}/`;

const FR_UNITS: Unit[] = [
  { title: 'Framework and presentation', body: 'Conceptual framework, Ind AS 1, 8, 10 and 34. How the paper tests presentation, and where students drop easy marks.' },
  { title: 'Assets', body: 'Ind AS 2, 16, 23, 36, 38, 40, 105 and 116. Measurement first, then the journal entries the examiner wants to see.' },
  { title: 'Revenue, liabilities and taxes', body: 'Ind AS 115, 19, 37, 12 and 20, built around the five-step model and the questions that repeat.' },
  { title: 'Financial instruments', body: 'Ind AS 32, 107 and 109. Classification, amortised cost and impairment, taught with worked tables.' },
  { title: 'Group accounting', body: 'Ind AS 103, 110, 111, 27 and 28. Goodwill, NCI and consolidation, the highest-weight block in the paper.' },
  { title: 'Everything else that scores', body: 'Ind AS 101, 102, 113, 33, 24 and 108, analysis of financial statements, and professional and ethical duty.' },
];

const AFM_UNITS: Unit[] = [
  { title: 'Financial policy and risk', body: 'Financial policy and corporate strategy, risk management and the frameworks the case studies lean on.' },
  { title: 'Capital budgeting and valuation', body: 'Advanced capital budgeting, security analysis, security valuation and corporate valuation.' },
  { title: 'Portfolio and funds', body: 'Portfolio management, securitisation and mutual funds, with the formula set reduced to what you need.' },
  { title: 'Derivatives', body: 'Derivatives analysis and valuation: futures, options and swaps, from pay-off diagrams to pricing.' },
  { title: 'Forex and interest rates', body: 'Foreign exchange exposure, international financial management and interest rate risk management.' },
  { title: 'Restructuring and new finance', body: 'Mergers, acquisitions and corporate restructuring, start-up finance and international financial centres.' },
];

const AA_UNITS: Unit[] = [
  { title: 'Accounting Standards', body: 'The AS set in the syllabus, one standard at a time, with the illustrations ICAI keeps asking.' },
  { title: 'Company accounts', body: 'Financial statements of companies under Schedule III, buy-back, and internal reconstruction.' },
  { title: 'Amalgamation', body: 'Purchase and pooling methods, purchase consideration and the entries in both books.' },
  { title: 'Branch and group', body: 'Branch accounting and consolidated financial statements of groups.' },
];

const FMSM_UNITS: Unit[] = [
  { title: 'Financing and analysis', body: 'Scope of FM, types of financing and ratio analysis.' },
  { title: 'Cost of capital and structure', body: 'Cost of capital, capital structure decisions and leverage.' },
  { title: 'Investment and dividend', body: 'Capital budgeting, dividend decisions and working capital management.' },
  { title: 'Strategic Management', body: 'Strategic analysis, strategic choices, and implementation and evaluation, written the way answers are marked.' },
];

const FND_UNITS: Unit[] = [
  { title: 'Foundations of accounting', body: 'Theoretical framework, the accounting process and bank reconciliation.' },
  { title: 'Core topics', body: 'Inventories, depreciation, bills of exchange and rectification of errors.' },
  { title: 'Final accounts', body: 'Final accounts of sole proprietors and of not-for-profit organisations.' },
  { title: 'Partnership and companies', body: 'Partnership accounts end to end, and an introduction to company accounts.' },
];

const VIDEO_MODES = ['Google Drive + PDF notes', 'Google Drive + printed notes', 'Pendrive + PDF notes', 'Pendrive + printed notes'];

const CFA_UNITS: Unit[] = [
  { title: 'Ethics', body: 'Ethical and Professional Standards: the Code, the Standards and the case questions that test them.' },
  { title: 'Quant', body: 'Quantitative Methods: rates and returns, time value of money, statistics, probability and hypothesis testing.' },
  { title: 'Economics', body: 'Firms and market structures, business cycles, fiscal and monetary policy, trade and currency exchange rates.' },
  { title: 'Corporate Issuers', body: 'Ownership and governance, capital investments, working capital, capital structure and the cost of capital.' },
  { title: 'FSA', body: 'Financial Statement Analysis: income statements, balance sheets, cash flows, inventories, long-term assets and taxes, read the way an analyst reads them.' },
  { title: 'Equity', body: 'Market organisation, indexes, efficiency, industry and company analysis, and equity valuation.' },
  { title: 'Fixed Income', body: 'Bond features, pricing and yields, the term structure, credit analysis and securitisation.' },
  { title: 'Derivatives', body: 'Forwards, futures, swaps and options: pricing by no-arbitrage and how each is used.' },
  { title: 'Alternatives', body: 'Private capital, real estate, infrastructure, natural resources, hedge funds and digital assets.' },
  { title: 'Portfolio', body: 'Portfolio risk and return, the planning process, behavioural biases and risk management.' },
];

export const COURSES: Course[] = [
  {
    slug: 'ca-final-fr', code: 'CAF-FR', exam: 'CA Final', kind: 'video', subject: 'Financial Reporting',
    title: 'CA Final · Financial Reporting', hot: true,
    blurb: 'Ind AS, consolidation and financial instruments, taught the way the paper is set: concept, then the question, then the marks.',
    price: [11440.68, 12711.86], buy: p('ca-final-fr-new-syllabus-full-course'),
    facts: [['Syllabus', 'New scheme'], ['Validity', '1 year'], ['Views', '2 per lecture'], ['Hours', '270']],
    modes: VIDEO_MODES, units: FR_UNITS,
  },
  {
    slug: 'ca-final-afm', code: 'CAF-AFM', exam: 'CA Final', kind: 'video', subject: 'Advanced Financial Management',
    title: 'CA Final · Advanced Financial Management', hot: true,
    blurb: 'Derivatives, forex, valuation and portfolio maths, with every formula tied to the kind of question it solves.',
    price: [9500, 12000], buy: p('ca-final-afm-new-syllabus-full-course'),
    facts: [['Syllabus', 'New scheme'], ['Format', 'Recorded']], modes: VIDEO_MODES, units: AFM_UNITS,
  },
  {
    slug: 'ca-final-fr-afm', code: 'FR+AFM', exam: 'CA Final', kind: 'video', subject: 'FR + AFM combo',
    title: 'CA Final · FR + AFM combo', off: '20% off',
    blurb: 'Both papers Prof. Malkan is known for, in one enrolment, for students taking Group 1 together.',
    price: [16752.54, 19769.49], buy: p('ca-final-afm-fr-new-syllabus-full-course'),
    facts: [['Syllabus', 'New scheme'], ['Format', 'Recorded']], modes: VIDEO_MODES, units: [...FR_UNITS.slice(0, 3), ...AFM_UNITS.slice(0, 3)],
  },
  {
    slug: 'ca-inter-advanced-accounting', code: 'CAI-AA', exam: 'CA Inter', kind: 'video', subject: 'Advanced Accounting',
    title: 'CA Inter · G1 · Advanced Accounting', off: '30% off', hot: true,
    blurb: 'The full Advanced Accounting course: standards, company accounts, amalgamation and consolidation.',
    price: [5634.75, 6524.58], buy: p('ca-inter-advanced-accounting'),
    facts: [['Syllabus', 'New scheme'], ['Group', 'Group 1']], modes: VIDEO_MODES, units: AA_UNITS,
  },
  {
    slug: 'ca-inter-advanced-accounting-4m', code: 'CAI-AA4', exam: 'CA Inter', kind: 'video', subject: 'Advanced Accounting',
    title: 'CA Inter · G1 · Advanced Accounting (4 months)',
    blurb: 'The same Advanced Accounting lectures with a 4-month validity, for students close to their attempt.',
    price: [4237.29], buy: p('ca-inter-gr-1-advanced-accounting-new-syllabus-full-course-4-months'),
    facts: [['Syllabus', 'New scheme'], ['Validity', '4 months']], units: AA_UNITS,
  },
  {
    slug: 'ca-inter-fm-sm', code: 'CAI-FMSM', exam: 'CA Inter', kind: 'video', subject: 'FM & SM',
    title: 'CA Inter · G2 · FM & SM', off: '30% off',
    blurb: 'Financial Management and Strategic Management together, as the paper sets them.',
    price: [5634.75, 6524.58], buy: p('ca-inter-fm-sm'),
    facts: [['Syllabus', 'New scheme'], ['Group', 'Group 2']], modes: VIDEO_MODES, units: FMSM_UNITS,
  },
  {
    slug: 'ca-inter-fm-sm-4m', code: 'CAI-FM4', exam: 'CA Inter', kind: 'video', subject: 'FM & SM',
    title: 'CA Inter · G2 · FM & SM (4 months)',
    blurb: 'The FM & SM course with a 4-month validity.',
    price: [4237.29], buy: p('ca-inter-g2-fm-sm-new-syllabus-full-course-4-months'),
    facts: [['Syllabus', 'New scheme'], ['Validity', '4 months']], units: FMSM_UNITS,
  },
  {
    slug: 'ca-inter-combo', code: 'CAI-G1G2', exam: 'CA Inter', kind: 'video', subject: 'Both groups',
    title: 'CA Inter · Advanced Accounting + FM & SM', off: '20% off',
    blurb: 'Advanced Accounting from Group 1 and FM & SM from Group 2, in one enrolment.',
    price: [12880, 14913.9], buy: p('ca-inter-g1-advanced-accounting-g2-fm-sm-full-course-new-syllabus'),
    facts: [['Syllabus', 'New scheme'], ['Groups', '1 and 2']], modes: VIDEO_MODES, units: [...AA_UNITS, ...FMSM_UNITS],
  },
  {
    slug: 'ca-inter-combo-4m', code: 'CAI-G1G24', exam: 'CA Inter', kind: 'video', subject: 'Both groups',
    title: 'CA Inter · AA + FM & SM (4 months)', off: '10% off',
    blurb: 'Both Inter subjects with a 4-month validity.',
    price: [7627.12], mrp: 8474.58, buy: p('ca-inter-g1-advanced-accounting-g2-fm-sm-full-course-new-syllabus-4-months'),
    facts: [['Syllabus', 'New scheme'], ['Validity', '4 months']], units: [...AA_UNITS, ...FMSM_UNITS],
  },
  {
    slug: 'ca-foundation-accounting', code: 'CAF-ACC', exam: 'CA Foundation', kind: 'video', subject: 'Accounting',
    title: 'CA Foundation · Accounting', off: '30% off',
    blurb: 'The first paper of the CA journey, built so the basics never need relearning at Inter.',
    price: [3855.34, 4745.17], buy: p('ca-foundation-accounting-new-syllabus-full-course'),
    facts: [['Syllabus', 'New scheme'], ['Format', 'Recorded']], modes: VIDEO_MODES, units: FND_UNITS,
  },

  // live batches
  {
    slug: 'live-ca-foundation', code: 'LIVE-FND', exam: 'CA Foundation', kind: 'live', subject: 'Accounting',
    title: 'CA Foundation · Live batch', status: 'Enrolling',
    blurb: 'Face to face in Kandivali, or live online. Ask questions in class.', price: [16949.15],
    buy: p('ca-final-fr-live-batch-face-to-face-live-online-2'), facts: [['Mode', 'Classroom + live online']], units: FND_UNITS,
  },
  {
    slug: 'live-ca-inter-g1', code: 'LIVE-G1', exam: 'CA Inter', kind: 'live', subject: 'Group 1',
    title: 'CA Inter · Group 1 · Live batch', status: 'Enrolling', hot: true,
    blurb: 'Face to face in Kandivali, or live online.', price: [21186.44],
    buy: p('ca-inter-live-batch-face-to-face-live-online'), facts: [['Mode', 'Classroom + live online']], units: AA_UNITS,
  },
  {
    slug: 'live-ca-inter-g2', code: 'LIVE-G2', exam: 'CA Inter', kind: 'live', subject: 'Group 2',
    title: 'CA Inter · Group 2 · Live batch', status: 'Enrolling',
    blurb: 'Face to face in Kandivali, or live online.', price: [21186.44],
    buy: p('ca-inter-gr-ii-live-batch-face-to-face-live-online'), facts: [['Mode', 'Classroom + live online']], units: FMSM_UNITS,
  },

  // books
  { slug: 'fr-pocket-book', code: 'FR-PB', exam: 'CA Final', kind: 'book', subject: 'FR', title: 'FR Pocket Book', blurb: 'Every Ind AS on a page or two, for the last week before the paper.', price: [475], buy: p('fr-pocket-book') },
  { slug: 'afm-compiler', code: 'AFM-CMP', exam: 'CA Final', kind: 'book', subject: 'AFM', title: 'AFM Compiler · Vol I & II', blurb: 'Past-paper and RTP questions, sorted chapter-wise, with solutions.', price: [713.33], buy: p('ca-final-sfm-compiler') },
  { slug: 'sfm-pocket-book', code: 'SFM-PB', exam: 'CA Final', kind: 'book', subject: 'AFM', title: 'SFM Pocket Book', blurb: 'The full formula and concept set in pocket size.', price: [238], buy: p('sfm-pocket-book') },
  { slug: 'aa-compiler', code: 'AA-CMP', exam: 'CA Inter', kind: 'book', subject: 'Adv. Accounting', title: 'Advanced Accounting Compiler 4.0', blurb: 'Questions from past papers, MTPs and RTPs, solved.', price: [857.14], buy: p('advanced-accounting-compiler-4-0') },
  { slug: 'as-pocket-book', code: 'AS-PB', exam: 'CA Inter', kind: 'book', subject: 'Accounting Standards', title: 'Accounting Standards Pocket Book', blurb: 'All the AS in the Inter syllabus, condensed.', price: [238], buy: p('accounting-standards-pocket-book-new-syllabus') },
  { slug: 'fnd-compiler', code: 'FND-CMP', exam: 'CA Foundation', kind: 'book', subject: 'Accounting', title: 'Foundation Accounting Compiler', blurb: 'Chapter-wise past-paper questions for Foundation Accounting.', price: [428.57], buy: p('ca-foundation-accounting-compiler') },

  // CFA®, sold on RM Atom, our study platform (prices read from its live catalog, 2026-12-15)
  {
    slug: 'cfa-level-1', code: 'CFA-L1', exam: 'CFA', kind: 'video', subject: 'CFA® Level I', title: 'CFA® Level I', hot: true,
    blurb: 'The full Level I course: video lectures, notes and mind maps for every reading, 75 practice questions per reading, subject mocks and full mocks, with an AI tutor on every page.',
    price: [4999, 7499], mrp: 9999, off: '50% off', buy: `${RM_ATOM}/signup`,
    facts: [['Attempts', 'Feb, May, Aug 2027'], ['Access', 'Till your exam month'], ['Free trial', '7 days'], ['Practice', '75 MCQs a reading']],
    modes: ['Pro', 'Elite, with a mentor'], modePrice: [4999, 7499], modeMrp: [9999, 14999],
    modeNote: ['Lectures, notes, mind maps, AI tutor, every MCQ and mock, and a study planner.', 'Everything in Pro, plus 1-on-1 mentor sessions for strategy and doubts.'],
    units: CFA_UNITS,
  },
  {
    slug: 'cfa-level-1-practice', code: 'CFA-PRAC', exam: 'CFA', kind: 'video', subject: 'CFA® practice pack', title: 'CFA® Level I · Practice pack',
    blurb: 'All the practice without the study material: chapter-wise MCQs for every reading, subject mocks and full exam-day mocks.',
    price: [4499], buy: `${RM_ATOM}/signup`,
    facts: [['Attempts', 'Feb, May, Aug 2027'], ['Access', 'Till your exam month'], ['Free trial', '7 days'], ['Mocks', 'Subject and full']],
    units: CFA_UNITS,
  },
  {
    slug: 'nism', code: 'NISM', exam: 'NISM', kind: 'platform', subject: 'Certifications', title: 'NISM certification practice', status: 'Free',
    blurb: 'Practice questions for NISM certifications, free on RM Atom.', buy: RM_ATOM,
  },
  {
    slug: 'frm', code: 'FRM-P1', exam: 'FRM', kind: 'platform', subject: 'Part I', title: 'FRM® Part I', status: 'Coming soon',
    blurb: 'FRM preparation is on its way. Leave your number and we will tell you when it opens.', buy: '/contact',
  },
];

export const bySlug = (slug?: string) => COURSES.find((c) => c.slug === slug);

export const inr = (n: number) => '₹' + Math.round(n).toLocaleString('en-IN');

export const priceLabel = (c: Course) => {
  if (c.status === 'Free') return 'Free';
  if (!c.price) return c.status ?? '';
  const [a, b] = c.price;
  return b ? `from ${inr(a)}` : inr(a);
};

export type FreeFile = { exam: 'CA Foundation' | 'CA Inter' | 'CA Final' | 'All'; type: 'Text book' | 'Compiler' | 'Revision' | 'Group'; title: string; href: string };

const up = (path: string) => `${STORE}/wp-content/uploads/${path}`;

export const FREE: FreeFile[] = [
  { exam: 'CA Final', type: 'Text book', title: 'FR Text Book 1', href: up('2026/08/FR-Book-1.pdf') },
  { exam: 'CA Final', type: 'Text book', title: 'FR Text Book 2', href: up('2026/08/FR-Book-2.pdf') },
  { exam: 'CA Final', type: 'Compiler', title: 'FR Compiler 4.0 · Vol I', href: up('2026/03/FR-VOLUME-I.pdf') },
  { exam: 'CA Final', type: 'Compiler', title: 'FR Compiler 4.0 · Vol II', href: up('2026/03/FR-VOLUME-II.pdf') },
  { exam: 'CA Final', type: 'Compiler', title: 'FR Compiler 4.0 · Vol III', href: up('2026/03/FR-VOLUME-III.pdf') },
  { exam: 'CA Final', type: 'Compiler', title: 'FR Compiler 4.0 · Vol IV', href: up('2026/03/FR-VOLUME-IV.pdf') },
  { exam: 'CA Final', type: 'Text book', title: 'AFM Text Book', href: up('2024/08/AFM-Text-book.pdf') },
  { exam: 'CA Final', type: 'Compiler', title: 'AFM Compiler 7.0 · Vol I', href: up('2024/10/CA-FINAL-AFM-COMPILER-7.0-VOLIME-I.pdf') },
  { exam: 'CA Final', type: 'Compiler', title: 'AFM Compiler 7.0 · Vol II', href: up('2024/10/CA-FINAL-AFM-COMPILER-7.0-VOLIME-II.pdf') },
  { exam: 'CA Inter', type: 'Text book', title: 'Advanced Accounting Text Book', href: up('2026/06/CA-Inter-Advanced-accounting.pdf') },
  { exam: 'CA Inter', type: 'Compiler', title: 'Advanced Accounting Compiler 5.0 · Vol I', href: up('2026/12/Advancec-Accounting-compiler-5.0-Volume-I.pdf') },
  { exam: 'CA Inter', type: 'Compiler', title: 'Advanced Accounting Compiler 5.0 · Vol II', href: up('2026/12/Advancec-Accounting-compiler-5.0-Volume-II.pdf') },
  { exam: 'CA Inter', type: 'Revision', title: 'Advanced Accounting Sprint Series', href: up('2026/06/Advanced-Accounting-Sprint-Series.pdf') },
  { exam: 'CA Inter', type: 'Text book', title: 'FM Text Book', href: up('2024/08/FM-Text-Book.pdf') },
  { exam: 'CA Inter', type: 'Compiler', title: 'FM Compiler 4.0', href: up('2026/11/CA-INTER-FM-COMPILER-4.0.pdf') },
  { exam: 'CA Foundation', type: 'Text book', title: 'Accounts Text Book', href: up('2024/08/Accounts-Text-Book.pdf') },
  { exam: 'CA Foundation', type: 'Compiler', title: 'Accounts Compiler 2.0', href: up('2024/08/CA-FOUNDATION-ACCOUNTING-COMPILER-2.0-JUNE-24-PAPER-UPDATED.pdf') },
  { exam: 'All', type: 'Revision', title: 'CA free revision lectures', href: `${STORE}/free-revision-lectures/` },
  ...TELEGRAM.map((t) => ({ exam: 'All' as const, type: 'Group' as const, title: `Telegram · ${t.label}`, href: t.href })),
];

export const EXAMS: { id: Exam; blurb: string }[] = [
  { id: 'CFA', blurb: 'The full Level I course: lectures, notes, 75 MCQs a reading and mocks, with a 7-day free trial.' },
  { id: 'CA Final', blurb: 'Financial Reporting and Advanced Financial Management, the two papers Prof. Malkan is known for.' },
  { id: 'CA Inter', blurb: 'Advanced Accounting and FM & SM, recorded or in a live batch, with books to match.' },
  { id: 'CA Foundation', blurb: 'Accounting from the first entry, recorded or in a live batch.' },
    { id: 'NISM', blurb: 'Certification practice, free on RM Atom.' },
  { id: 'FRM', blurb: 'Coming soon. Ask to be told when it opens.' },
];

// Real lectures and shorts from the YouTube channel (RSS feed, read 2026-12-15).
export type Video = { id: string; title: string; tag: string; portrait: boolean };
export const VIDEOS: Video[] = [
  { id: 'JwqNY_DbbPc', title: "Don't join any CA Final batch until you watch this", tag: 'CA Final · FR', portrait: true },
  { id: '077dGP-1JbA', title: '3 mistakes to avoid in CA Inter Advanced Accounting', tag: 'CA Inter', portrait: true },
  { id: 'bsJPfiMDSxM', title: 'Buyback and the Capital Redemption Reserve in one minute', tag: 'CA Inter', portrait: true },
  { id: 'RU-ye-8fX8M', title: 'Long straddle in 60 seconds', tag: 'Derivatives', portrait: true },
  { id: 'fGy0K6PIzf8', title: 'Financial assets: IFRS vs US GAAP', tag: 'CFA Level I', portrait: true },
  { id: '7V58Ehz_eNQ', title: 'Multi-stage dividend discount model', tag: 'Valuation', portrait: true },
  { id: 'KBi6nyLGi48', title: 'Day 1 vs day 120: what consistency does', tag: 'Study habits', portrait: true },
];
export const ytThumb = (id: string) => `https://i.ytimg.com/vi/${id}/maxresdefault.jpg`;
export const ytUrl = (id: string) => `https://www.youtube.com/watch?v=${id}`;

// From the channel's own announcement (thumbnail of JwqNY_DbbPc).
export const NEXT_BATCH = { label: 'New CA Final FR batch starts 2 Jan 2027', video: 'JwqNY_DbbPc' };
