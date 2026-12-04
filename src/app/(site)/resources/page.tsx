import type { Metadata } from 'next';
import Link from 'next/link';
import { GUIDES, GUIDE_BLURBS, guidePath, longDate } from '@/lib/resources';

const title = 'Guides for New Lawyers and Small Businesses';
const description = 'Free LegalGrads guides: bar exam cost by state with a licensing cost calculator, IOLTA and malpractice insurance for new solo attorneys, small business legal work outside court, and the post-bar licensing tracker.';
export const metadata: Metadata = { title, description, alternates: { canonical: '/resources/' }, openGraph: { title, description, url: '/resources/' } };

export default function Page() {
  const ld = {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage', name: title, url: 'https://legalgrads.com/resources/', description,
    mainEntity: { '@type': 'ItemList', itemListElement: [
      ...GUIDES.map((g, i) => ({ '@type': 'ListItem', position: i + 1, url: `https://legalgrads.com${g.path}`, name: g.h1 })),
      { '@type': 'ListItem', position: GUIDES.length + 1, url: 'https://legalgrads.com/resources/post-bar-licensing-tracker/', name: 'Post-bar licensing tracker' },
    ] },
  };
  return (
    <div className="mx-auto max-w-4xl px-4 py-10" data-testid="resources-index">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }} />
      <h1 className="font-display text-3xl font-extrabold tracking-tight text-navy sm:text-4xl">Resources</h1>
      <p className="mt-3 max-w-2xl text-lg text-ink">Plain guides built from official sources. Every fee links to the board, court, or agency that publishes it. These guides are general information, not legal advice.</p>
      <ul className="mt-8 grid gap-4 sm:grid-cols-2">
        {GUIDES.map((g) => {
          const b = GUIDE_BLURBS[g.slug];
          return (
            <li key={g.slug} className="rounded-3xl bg-white p-5 shadow-pill ring-1 ring-navy/10">
              <p className="text-xs font-bold uppercase tracking-wide text-ink">{b?.who}</p>
              <h2 className="mt-1 font-display text-xl font-extrabold text-navy"><Link href={guidePath(g.slug)}>{b?.label ?? g.h1}</Link></h2>
              <p className="mt-2 text-sm text-copy">{b?.blurb}</p>
              <p className="mt-3 text-xs text-ink">Last verified {longDate(g.lastVerified)}</p>
            </li>
          );
        })}
        <li className="rounded-3xl bg-white p-5 shadow-pill ring-1 ring-navy/10">
          <p className="text-xs font-bold uppercase tracking-wide text-ink">Newly admitted attorneys</p>
          <h2 className="mt-1 font-display text-xl font-extrabold text-navy"><Link href="/resources/post-bar-licensing-tracker/">Post-bar licensing tracker</Link></h2>
          <p className="mt-2 text-sm text-copy">First license fees, oath and swearing-in steps, first-year CLE, and UBE transfer rules for all 50 states and D.C.</p>
        </li>
      </ul>
      <p className="mt-10 text-sm text-ink">Looking for an attorney instead? <Link className="font-semibold text-purple" href="/find-lawyer/">Browse newly licensed attorneys</Link> or see <Link className="font-semibold text-purple" href="/specialties/">practice areas</Link>.</p>
    </div>
  );
}
