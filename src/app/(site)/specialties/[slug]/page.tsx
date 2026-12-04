import type { Metadata } from 'next';
import { SPECIALTIES } from '@/lib/catalog';
import { SpecialtyDetail } from '@/views/MarketingViews';
import { SPECIALTY_COPY } from '@/lib/specialtyContent';
export const dynamicParams = false;
export function generateStaticParams() { return SPECIALTIES.map((s) => ({ slug: s.slug })); }
export function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  return params.then(({ slug }) => {
    const name = SPECIALTIES.find((s) => s.slug === slug)?.name ?? 'Practice area';
    const copy = SPECIALTY_COPY[slug];
    const title = copy?.seoTitle ?? `${name} attorneys`;
    const description = copy?.metaDescription ?? `Find newly licensed attorneys who help with ${name.toLowerCase()}. Check State Bar license details and contact attorneys directly on LegalGrads.`;
    return { title, description, alternates: { canonical: `/specialties/${slug}/` }, openGraph: { title, description, url: `/specialties/${slug}/` } };
  });
}
export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  return <SpecialtyDetail slug={slug} />;
}
