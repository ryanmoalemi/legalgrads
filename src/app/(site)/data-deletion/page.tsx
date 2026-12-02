import type { Metadata } from 'next';
import { Suspense } from 'react';
import { PageIntro } from '@/components/ui';
import { CONTACT_EMAIL } from '@/lib/site';
import { DeletionView } from '@/views/Forms';

export const metadata: Metadata = {
  title: 'Data deletion',
  description: 'Ask LegalGrads to delete your account data or take down an attorney listing created from public State Bar records.',
  alternates: { canonical: '/data-deletion/' },
};

export default function Page() {
  return (
    <>
      <div className="mx-auto max-w-xl px-4 pt-10">
        <PageIntro
          title="Data deletion"
          body={`Email ${CONTACT_EMAIL} and ask us to delete the address, application, or public listing you name. We do not delete anything until that email is sent.`}
        />
      </div>
      <Suspense fallback={<p className="mx-auto max-w-xl px-4 py-10">Loading deletion request…</p>}>
        <DeletionView />
      </Suspense>
    </>
  );
}
