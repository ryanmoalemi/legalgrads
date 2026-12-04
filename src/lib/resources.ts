// /resources/ guides. Source Markdown is content/resources/*.md; scripts/build_resources.py renders
// it into src/data/resources.json so the static build needs no Markdown dependency.
import guides from '@/data/resources.json';

export type Guide = {
  slug: string;
  path: string;
  title: string;
  h1: string;
  description: string;
  lastVerified: string;
  keyword: string;
  audience: string;
  faq: { q: string; a: string }[];
  toc: { id: string; text: string }[];
  /** Rendered HTML. A guide with a calculator has two parts; the calculator goes between them. */
  html: string[];
  words: number;
};

export const GUIDES = guides as Guide[];
export const RESOURCES_PATH = '/resources/';
export const guideBySlug = (slug: string) => GUIDES.find((g) => g.slug === slug);
export const guidePath = (slug: string) => `${RESOURCES_PATH}${slug}/`;

/** "2026-12-01" as "December 1, 2026" without time zone drift. */
export function longDate(iso: string): string {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso);
  if (!m) return iso;
  const names = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  return `${names[Number(m[2]) - 1]} ${Number(m[3])}, ${m[1]}`;
}

/** Short card copy for the /resources/ index and cross-links. */
export const GUIDE_BLURBS: Record<string, { label: string; who: string; blurb: string }> = {
  'bar-exam-cost-by-state': {
    label: 'Bar exam cost by state',
    who: 'Law students and new grads',
    blurb: 'Official exam, laptop, MPRE, character and fitness, and first license fees for 12 states, with a Total Cost to Get Licensed calculator.',
  },
  'new-lawyer-iolta-malpractice-insurance': {
    label: 'IOLTA accounts and malpractice insurance',
    who: 'New solo and independent attorneys',
    blurb: 'When you need a client trust account, how to open one, the commingling rules, and which states require or disclose malpractice coverage.',
  },
  'small-business-legal-work-outside-court': {
    label: 'Small business legal work outside court',
    who: 'Small business owners',
    blurb: 'LLCs, leases, contracts, contractor agreements, demand letters, and trademarks: what an attorney does, official filing fees, and how to check a license.',
  },
};
