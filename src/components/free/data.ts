import { FREE, type FreeFile } from '../../data/catalog';
import { fileSize } from '../../lib/api';
import { type Tone, tone } from '../Bits';

export type Item = Omit<FreeFile, 'exam' | 'type'> & { exam: string; type: string; size?: string; bytes?: number };

/** Sizes of the PDFs as uploaded (Dec 2026), so the build-time list shows them too. */
const KNOWN_SIZE: Record<string, number> = {
  'FR-Book-1.pdf': 7857582, 'FR-Book-2.pdf': 7131458, 'FR-VOLUME-I.pdf': 4987600, 'FR-VOLUME-II.pdf': 4680264,
  'Super-5-Marathon-Advanced-Accounting.pdf': 6297910, 'FR-VOLUME-III.pdf': 4424858, 'FR-VOLUME-IV.pdf': 811929, 'AFM-Text-book.pdf': 5065894,
  'CA-FINAL-AFM-COMPILER-7.0-VOLIME-I.pdf': 4469601, 'CA-FINAL-AFM-COMPILER-7.0-VOLIME-II.pdf': 5104765,
  'CA-Inter-Advanced-accounting.pdf': 5403165, 'Advancec-Accounting-compiler-5.0-Volume-I.pdf': 6694215,
  'Advancec-Accounting-compiler-5.0-Volume-II.pdf': 6129467, 'Advanced-Accounting-Sprint-Series.pdf': 3041735,
  'FM-Text-Book.pdf': 7531738, 'CA-INTER-FM-COMPILER-4.0.pdf': 9592887,
  'Accounts-Text-Book.pdf': 5862056, 'CA-FOUNDATION-ACCOUNTING-COMPILER-2.0-JUNE-24-PAPER-UPDATED.pdf': 6694932,
};
export const knownBytes = (href: string): number | undefined => KNOWN_SIZE[decodeURIComponent(href.split('/').pop()?.split('?')[0] ?? '')];
export const knownSize = (href: string) => fileSize(knownBytes(href));

export const isPdf = (f: Item) => f.href.toLowerCase().split('?')[0].endsWith('.pdf');

/** Build-time list: used while the API loads, and whenever it is down or empty. */
export const FALLBACK: Item[] = FREE.map((f) => ({ ...f, size: knownSize(f.href) || undefined, bytes: knownBytes(f.href) }));
export const EXTRAS = FALLBACK.filter((f) => !isPdf(f)); // revision lectures and Telegram groups stay in the code


/** Short code printed big on covers and spines: FR, AFM, AA, FM, ACC. */
export function bookCode(title: string) {
  const t = title.trim();
  if (/^advanced accounting/i.test(t)) return 'AA';
  if (/^accounts?\b/i.test(t)) return 'ACC';
  const first = t.split(/[\s·]+/)[0] ?? '';
  if (/^[A-Z&]{2,5}$/.test(first)) return first;
  return t.split(/\s+/).slice(0, 2).map((w) => w[0]?.toUpperCase() ?? '').join('');
}

/** The title without the middle dot, e.g. "FR Compiler 4.0, Vol I". */
export const plainTitle = (title: string) => title.replace(/\s*·\s*/g, ', ').replace(/\bVol /g, 'Vol\u00a0');

/** "Vol I" when the title names a volume. */
export const volume = (title: string) => title.match(/vol(?:ume)?\.?\s*([IVX\d]+)/i)?.[1];

/** One line under the code: "Compiler 4.0, Vol II" or "Text Book 1". */
export function coverLine(f: Item) {
  const code = bookCode(f.title);
  let rest = f.title.replace(/^advanced accounting\s*/i, '').replace(/^accounts?\s*/i, '');
  if (rest.startsWith(code)) rest = rest.slice(code.length);
  rest = plainTitle(rest.trim()).replace(/^,\s*/, '');
  return rest || f.type;
}

export const mb = (bytes?: number) => (bytes ? bytes / (1024 * 1024) : 0);

/** Spine thickness in px, from the file size, so heavier PDFs are thicker books. */
export const thickness = (f: Item, scale = 1) => Math.round((30 + Math.min(10, mb(f.bytes) || 4) * 5.4) * scale);

/** Book height in px by kind. */
export const bookHeight = (f: Item, scale = 1) =>
  Math.round((f.type === 'Text book' ? 300 : f.type === 'Compiler' ? 282 : f.type === 'Revision' ? 252 : 270) * scale);

/** Darker shade of an exam colour, for spines and board edges. */
export const shade = (c: string, k = 18) => `color-mix(in srgb, ${c} ${100 - k}%, #000)`;

/**
 * Cover colours for a book. CA Final would be all black by exam colour, so its books are bound
 * by subject instead: FR in vermilion, AFM in mustard; compilers invert to a light or dark cloth
 * with the subject colour as their band. Every other exam keeps its exam colour.
 */
const VERMILION = '#CF4A2E', MUSTARD = '#E9B53C', INK = '#0C0C10', PAPER = '#F2F2EE', LIME = '#E1FF3C';
export function bookTone(f: Item): Tone {
  const base = tone(f.exam);
  if (f.exam !== 'CA Final') return base;
  const code = bookCode(f.title), compiler = f.type === 'Compiler';
  if (code === 'FR') return compiler ? { ...base, bg: PAPER, fg: INK, acc: VERMILION } : { ...base, bg: VERMILION, fg: '#FFFFFF', acc: LIME };
  if (code === 'AFM') return compiler ? { ...base, bg: INK, fg: '#FFFFFF', acc: MUSTARD } : { ...base, bg: MUSTARD, fg: INK, acc: INK };
  return base;
}

/** Ink or white text on a colour band. */
export const onBand = (c: string) => ([LIME, MUSTARD, PAPER, '#FBFBF8'].includes(c) ? INK : '#FFFFFF');

/* The public "RM's ATOM" Google Drive: one folder per exam, each split by level.
   Folder ids read from the shared folder on 2026-12-22. The drawer opens the exam
   folder; the tabs are what is inside, for show. New sub-folders added on Drive
   appear there anyway, only the tabs here would need a touch. */
export const DRIVE_HREF = 'https://drive.google.com/drive/folders/1g-I1ZOfOjjTBnXdCiAxqJBsb16nS5f-_';
export const driveFolder = (id: string) => `https://drive.google.com/drive/folders/${id}`;
export type DriveDrawer = { code: string; name: string; reg?: boolean; id: string; tabs: string[] };
export const DRIVE: DriveDrawer[] = [
  { code: 'CFA', name: 'CFA', reg: true, id: '13ZQC_ER9mCuwUtz-VQAzvtQAJVYzpDjG', tabs: ['Level I', 'Level II', 'Level III'] },
  { code: 'CA', name: 'CA', id: '1RH-a3liQai2QVhny_yPeLCp3jtdf8s17', tabs: ['CA Final', 'CA Inter', 'CA Foundation'] },
  { code: 'FRM', name: 'FRM', id: '1JX2hcpIhm7ptst3kBEMacdJkfCdu92Y0', tabs: ['Part 1', 'Part 2'] },
  { code: 'ACCA', name: 'ACCA', id: '1jZVGndjbYWAHt5bPCbbwUfwDOs14gXNs', tabs: ['Knowledge', 'Skill', 'Professional'] },
  { code: 'US CMA', name: 'US CMA', id: '1VDHlnRUQmxjp1MS7V28rJz1bG6NXSlOC', tabs: ['Part 1', 'Part 2'] },
  { code: 'CAIA', name: 'CAIA', id: '1HiXO5936eEB95TAsk1rw6NPyIP_Z2L2C', tabs: ['2026 notes'] },
  { code: 'NISM', name: 'NISM', id: '1lvY57RpRWf8Yc3cc1TCnyH5IopMDtcvC', tabs: ['Video lectures', 'Chapter MCQs', 'Study material'] },
];
