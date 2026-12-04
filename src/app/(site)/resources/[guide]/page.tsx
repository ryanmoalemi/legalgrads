import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { TotalCostCalculator } from '@/components/resources/TotalCostCalculator';
import { GUIDES, GUIDE_BLURBS, RESOURCES_PATH, guideBySlug, guidePath, longDate } from '@/lib/resources';

type Params = { guide: string };
export const dynamicParams = false;
export function generateStaticParams() { return GUIDES.map((g) => ({ guide: g.slug })); }

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const g = guideBySlug((await params).guide);
  if (!g) return {};
  return { title: g.title, description: g.description, alternates: { canonical: g.path }, openGraph: { title: g.title, description: g.description, url: g.path, type: 'article' } };
}

export default async function Page({ params }: { params: Promise<Params> }) {
  const g = guideBySlug((await params).guide);
  if (!g) notFound();
  const url = `https://legalgrads.com${g.path}`;
  const ld = {
    '@context': 'https://schema.org',
    '@graph': [
      { '@type': 'Article', '@id': `${url}#article`, headline: g.h1, description: g.description, url, dateModified: g.lastVerified, inLanguage: 'en-US',
        author: { '@type': 'Organization', name: 'LegalGrads', url: 'https://legalgrads.com/' }, publisher: { '@type': 'Organization', name: 'LegalGrads', url: 'https://legalgrads.com/' } },
      { '@type': 'FAQPage', mainEntity: g.faq.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })) },
      { '@type': 'BreadcrumbList', itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Home', item: 'https://legalgrads.com/' },
        { '@type': 'ListItem', position: 2, name: 'Resources', item: 'https://legalgrads.com/resources/' },
        { '@type': 'ListItem', position: 3, name: GUIDE_BLURBS[g.slug]?.label ?? g.h1, item: url },
      ] },
    ],
  };
  const others = GUIDES.filter((x) => x.slug !== g.slug);
  return (
    <article className="lg-guide mx-auto max-w-3xl px-4 py-10" data-testid="resource-guide">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }} />
      <nav className="text-sm text-ink" aria-label="Breadcrumb"><Link href="/">Home</Link> › <Link href={RESOURCES_PATH}>Resources</Link> › {GUIDE_BLURBS[g.slug]?.label ?? g.h1}</nav>
      <h1 className="mt-3 font-display text-3xl font-extrabold tracking-tight text-navy sm:text-4xl">{g.h1}</h1>
      <p className="mt-2 text-sm text-ink">Last verified {longDate(g.lastVerified)} · LegalGrads</p>
      {g.toc.length > 3 ? (
        <nav className="mt-6 rounded-2xl bg-cream p-4 text-sm ring-1 ring-navy/10" aria-label="On this page">
          <p className="font-display font-bold text-navy">On this page</p>
          <ol className="mt-2 list-decimal space-y-1 pl-5">
            {g.toc.map((t) => <li key={t.id}><a className="text-purple" href={`#${t.id}`}>{t.text}</a></li>)}
          </ol>
        </nav>
      ) : null}
      <div className="lg-guide__body" dangerouslySetInnerHTML={{ __html: g.html[0] }} />
      {g.html.length > 1 ? (
        <>
          <TotalCostCalculator />
          <div className="lg-guide__body" dangerouslySetInnerHTML={{ __html: g.html[1] }} />
        </>
      ) : null}
      <aside className="mt-12 border-t border-line pt-6" aria-labelledby="more-guides">
        <h2 id="more-guides" className="font-display text-xl font-extrabold text-navy">More LegalGrads guides</h2>
        <ul className="mt-3 space-y-2">
          {others.map((o) => <li key={o.slug}><Link className="font-semibold text-purple" href={guidePath(o.slug)}>{GUIDE_BLURBS[o.slug]?.label ?? o.h1}</Link></li>)}
          <li><Link className="font-semibold text-purple" href="/resources/post-bar-licensing-tracker/">Post-bar licensing tracker: all 50 states and D.C.</Link></li>
          <li><Link className="font-semibold text-purple" href={RESOURCES_PATH}>All resources</Link></li>
        </ul>
      </aside>
    </article>
  );
}
