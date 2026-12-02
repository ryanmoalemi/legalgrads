import type { Metadata } from 'next';
import { Suspense } from 'react';
import { ClaimView } from '@/views/ClaimFlow';

export const metadata: Metadata = {
  title: 'Claim your profile',
  description: 'Find your public LegalGrads profile with your licensing state and bar number, then claim it with an email code. The standard listing is free.',
  alternates: { canonical: '/claim/' },
};

export default function Page() {
  return (
    <div className="lg-claim">
      <section className="lg-band">
        <div className="lg-container lg-claim__band">
          <h1 id="claim-heading">Find your profile to claim it.</h1>
          <p id="claim-sub" className="lg-sub">Your standard listing is free. Always.</p>
          <span className="lg-accent" aria-hidden="true" />
        </div>
      </section>
      <Suspense fallback={<p className="px-4 py-10">Loading claim page…</p>}>
        <ClaimView />
      </Suspense>
    </div>
  );
}
