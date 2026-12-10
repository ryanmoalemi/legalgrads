// /news/ stories. Source Markdown is content/news/*.md; scripts/build_news.py renders it into
// src/data/news.json (newest first) so the static build needs no Markdown dependency.
import stories from '@/data/news.json';

export type NewsStory = {
  slug: string;
  path: string;
  title: string;
  h1: string;
  seoTitle: string;
  description: string;
  date: string;
  updated: string;
  updatedNote: string;
  author: string;
  category: string;
  tags: string[];
  hero: string;
  ogImage: string;
  heroAlt: string;
  photoCredit: string;
  photoCreditUrl: string;
  license: string;
  licenseUrl: string;
  dataCsv: string;
  faq: { q: string; a: string }[];
  toc: { id: string; text: string }[];
  html: string;
  words: number;
};

export const NEWS = stories as NewsStory[];
export const NEWS_PATH = '/news/';
export const SITE_URL = 'https://legalgrads.com';
export const storyBySlug = (slug: string) => NEWS.find((s) => s.slug === slug);

/** "2026-12-10" as "December 10, 2026" without time zone drift. */
export function newsDate(iso: string): string {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso);
  if (!m) return iso;
  const names = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  return `${names[Number(m[2]) - 1]} ${Number(m[3])}, ${m[1]}`;
}
