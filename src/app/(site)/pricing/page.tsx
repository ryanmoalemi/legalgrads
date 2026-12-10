import type { Metadata } from 'next';
import { PricingView } from '@/views/MarketingViews';
export const metadata: Metadata = { title: 'Pricing', description: 'LegalGrads listings are free for newly licensed attorneys. LegalGrads is free for attorneys and visitors. We never charge for listings or placement.', alternates: { canonical: '/pricing/' } };
export default function Page() { return <PricingView />; }
