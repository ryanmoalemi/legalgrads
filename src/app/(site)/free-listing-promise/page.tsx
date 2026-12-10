import type { Metadata } from 'next';
import { FreeListingPromiseView } from '@/views/FreeListingPromiseView';
export const metadata: Metadata = {
  title: 'Our free listing promise',
  description: 'Every attorney on LegalGrads gets a standard listing that is free for life. What is included and what we will never charge for.',
  alternates: { canonical: '/free-listing-promise/' },
};
export default function Page() { return <FreeListingPromiseView />; }
