import type { Metadata } from 'next';
import Link from 'next/link';
import { NEWS, NEWS_PATH, newsDate } from '@/lib/news';

const title = 'Legal news for new lawyers and small business owners';
const description = 'Short, sourced stories on bar admission, licensing and law school rules. Every story links the primary documents. No paywall, no sign-up.';
export const metadata: Metadata = {
  title, description, alternates: { canonical: NEWS_PATH },
  openGraph: { title, description, url: NEWS_PATH, type: 'website' },
  twitter: { card: 'summary_large_image', title, description },
};

export default function Page() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-12" data-testid="news-index">
      <nav className="text-sm text-ink" aria-label="Breadcrumb"><Link href="/">Home</Link> › Legal news</nav>
      <h1 className="mt-3 font-display text-4xl font-extrabold tracking-tight text-navy">Legal news</h1>
      <p className="mt-3 text-lg text-ink">{description}</p>
      <ol className="mt-8 space-y-8">
        {NEWS.map((s) => (
          <li key={s.slug} className="border-b border-line pb-8">
            <p className="text-xs font-bold uppercase tracking-wide text-purple">{s.category}</p>
            <h2 className="mt-1 font-display text-2xl font-extrabold text-navy"><Link href={s.path}>{s.h1}</Link></h2>
            <p className="mt-2 text-sm text-ink">By {s.author} · <time dateTime={s.date}>{newsDate(s.date)}</time></p>
            <p className="mt-2 text-ink">{s.description}</p>
          </li>
        ))}
      </ol>
    </div>
  );
}
