import { lazy, Suspense } from 'react';
import type { ReactElement } from 'react';
import { StatusMessage } from '@house/ui';
import { developerSections } from '../registry/developer-sections';
const Tickets = lazy(() => import('./tickets/TicketsPage'));
const Components = lazy(() => import('./components/ComponentsPage'));
export default function DeveloperPage({ tab }: { tab: string }): ReactElement {
  const section = developerSections.find((s) => s.id === tab);
  return (
    <main
      id="main-content"
      className="settings-content developer-page"
      aria-label={section?.title}
    >
      <div className="page-heading">
        <small className="eyebrow">Settings / Developer</small>
        <h1>{section?.title}</h1>
        <p className="settings-description">{section?.description}</p>
      </div>
      <Suspense fallback={<StatusMessage>Loading developer tools…</StatusMessage>}>
        {tab === 'developer-tickets' ? <Tickets /> : <Components />}
      </Suspense>
    </main>
  );
}
