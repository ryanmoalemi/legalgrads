import type { Metadata } from 'next';
import { cityGroups } from '@/lib/profiles';
import { AboutView } from '@/views/MarketingViews';
export const metadata: Metadata = { title: 'About', description: 'LegalGrads is a free directory of newly licensed attorneys. Public profiles cover the states in the homepage search. The licensing tracker covers all 50 states and D.C.', alternates: { canonical: '/about/' } };
export default function Page() {
  const profileStates = new Set(cityGroups().map((group) => group.stateCode)).size;
  return <AboutView profileStates={profileStates} />;
}
