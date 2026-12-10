import type { Metadata } from 'next';
import { Suspense } from 'react';
import { PublicRecordIndex } from '@/components/PublicRecordIndex';
import { DirectoryView } from '@/views/DirectoryView';

export const metadata: Metadata = {
  title: 'Find an attorney',
  description: 'Search Claimed attorney profiles, or open Unclaimed public profiles from official licensing rosters by state and city.',
  alternates: { canonical: '/find-lawyer/' },
};

export default function Page() {
  return (
    <>
      <div className="lg-dir">
        <section className="lg-band">
          <div className="lg-container">
            <h1 className="lg-dir__title">Find an attorney</h1>
            <p className="lg-sub lg-dir__lead">Search every listed attorney. Claimed profiles are listed first because they include details the attorney added. Claiming is free. Unclaimed profiles come from official licensing records and do not list practice areas yet.</p>
            <span className="lg-accent" aria-hidden="true" />
          </div>
        </section>
        <Suspense fallback={null}><DirectoryView /></Suspense>
      </div>
      <PublicRecordIndex />
    </>
  );
}
