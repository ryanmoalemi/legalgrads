import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { NEWS, NEWS_PATH, SITE_URL, newsDate, storyBySlug } from '@/lib/news';

type Params = { slug: string };
export const dynamicParams = false;
export function generateStaticParams() { return NEWS.map((s) => ({ slug: s.slug })); }

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const s = storyBySlug((await params).slug);
  if (!s) return {};
  const images = s.ogImage ? [{ url: s.ogImage, width: 1200, height: 630, alt: s.heroAlt }] : undefined;
  return {
    title: { absolute: s.seoTitle },
    description: s.description,
    alternates: { canonical: s.path },
    authors: [{ name: s.author }],
    openGraph: {
      title: s.seoTitle, description: s.description, url: s.path, type: 'article', siteName: 'LegalGrads',
      publishedTime: s.date, modifiedTime: s.updated, authors: [s.author], section: s.category || undefined, tags: s.tags, images,
    },
    twitter: { card: 'summary_large_image', title: s.seoTitle, description: s.description, images: s.ogImage ? [s.ogImage] : undefined },
  };
}

export default async function Page({ params }: { params: Promise<Params> }) {
  const s = storyBySlug((await params).slug);
  if (!s) notFound();
  const url = `${SITE_URL}${s.path}`;
  const ld = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'NewsArticle', '@id': `${url}#article`, headline: s.h1, description: s.description, url, mainEntityOfPage: url,
        datePublished: s.date, dateModified: s.updated, inLanguage: 'en-US',
        ...(s.hero ? { image: [`${SITE_URL}${s.hero}`, ...(s.ogImage && s.ogImage !== s.hero ? [`${SITE_URL}${s.ogImage}`] : [])] } : {}),
        author: { '@type': 'Organization', name: s.author, url: `${SITE_URL}/` },
        publisher: { '@type': 'Organization', name: 'LegalGrads', url: `${SITE_URL}/`, logo: { '@type': 'ImageObject', url: `${SITE_URL}/icons/icon-512.png` } },
        ...(s.tags.length ? { keywords: s.tags.join(', ') } : {}),
      },
      { '@type': 'FAQPage', mainEntity: s.faq.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })) },
      { '@type': 'BreadcrumbList', itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Home', item: `${SITE_URL}/` },
        { '@type': 'ListItem', position: 2, name: 'Legal news', item: `${SITE_URL}${NEWS_PATH}` },
        { '@type': 'ListItem', position: 3, name: s.h1, item: url },
      ] },
    ],
  };
  const others = NEWS.filter((x) => x.slug !== s.slug).slice(0, 5);
  return (
    <article className="lg-guide mx-auto max-w-3xl px-4 py-10" data-testid="news-story">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }} />
      <nav className="text-sm text-ink" aria-label="Breadcrumb"><Link href="/">Home</Link> › <Link href={NEWS_PATH}>Legal news</Link> › <span>{s.category || 'Story'}</span></nav>
      <h1 className="mt-3 font-display text-3xl font-extrabold tracking-tight text-navy sm:text-4xl">{s.h1}</h1>
      <p className="mt-3 text-sm text-ink" data-testid="news-byline">
        By <Link className="font-semibold text-purple underline" href="/how-we-build-legalgrads/">{s.author}</Link> · <time dateTime={s.date}>{newsDate(s.date)}</time>
      </p>
      {s.updatedNote ? <p className="mt-1 text-sm text-ink/80" data-testid="news-updated">Updated {s.updatedNote}</p> : null}
      {s.hero ? (
        <figure className="mt-6">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={s.hero} alt={s.heroAlt} width={2400} height={1350} className="aspect-video w-full rounded-2xl object-cover" fetchPriority="high" />
          <figcaption className="mt-2 text-xs text-ink/80">
            Photo: <a className="underline" href={s.photoCreditUrl} rel="noopener" target="_blank">{s.photoCredit}</a>, <a className="underline" href={s.licenseUrl} rel="noopener license" target="_blank">{s.license}</a>
          </figcaption>
        </figure>
      ) : null}
      <div className="lg-guide__body" dangerouslySetInnerHTML={{ __html: s.html }} />
      <aside className="mt-12 border-t border-line pt-6" aria-labelledby="more-news">
        <h2 id="more-news" className="font-display text-xl font-extrabold text-navy">More from LegalGrads</h2>
        <ul className="mt-3 space-y-2">
          {others.map((o) => <li key={o.slug}><Link className="font-semibold text-purple" href={o.path}>{o.h1}</Link></li>)}
          <li><Link className="font-semibold text-purple" href={NEWS_PATH}>All legal news</Link></li>
          <li><Link className="font-semibold text-purple" href="/resources/">Guides and resources</Link></li>
        </ul>
      </aside>
    </article>
  );
}
