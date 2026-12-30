import { lazy, Suspense } from 'react';
import type { ReactElement } from 'react';
import { StatusMessage } from '@house/ui';
import { Page } from '../layout/Page';
const Tickets = lazy(() => import('./tickets/TicketsPage'));
const Components = lazy(() => import('./components/ComponentsPage'));
export default function DeveloperPage({ tab }: { tab: string }): ReactElement {
  return (
    <Page id={tab}>
      <Suspense fallback={<StatusMessage>Loading…</StatusMessage>}>
        {tab === 'developer-tickets' ? <Tickets /> : <Components />}
      </Suspense>
    </Page>
  );
}
