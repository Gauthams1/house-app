import { Component, lazy, Suspense, useState, useSyncExternalStore } from 'react';
import type { ComponentType, ReactElement, ReactNode } from 'react';
import { usePreferences } from '@house/editor-react';
import { StatusMessage } from '@house/ui';
import { SettingsNavigation } from '../navigation/SettingsNavigation';
import { AboutPage } from '../pages/AboutPage';
import { AppearancePage } from '../pages/AppearancePage';
import { CanvasPage } from '../pages/CanvasPage';
import { CollaborationPage } from '../pages/CollaborationPage';
import { DefaultsPage } from '../pages/DefaultsPage';
import { DrawingsPage } from '../pages/DrawingsPage';
import { ExportPage } from '../pages/ExportPage';
import { FilesPage } from '../pages/FilesPage';
import { GeneralPage } from '../pages/GeneralPage';
import { KeyboardPage } from '../pages/KeyboardPage';
import { LibraryPage } from '../pages/LibraryPage';
import { PerformancePage } from '../pages/PerformancePage';
import { PrivacyPage } from '../pages/PrivacyPage';
import { UnitsPage } from '../pages/UnitsPage';
import { visibleSettingsTab } from '../registry/settings-groups';
import { notice } from '../services/notice';
import {
  SettingsServicesContext,
  useSettingsServices,
} from '../services/SettingsServices';
import type { SettingsServices } from '../services/SettingsServices';
import { ConnectionsPage } from '../connections/ConnectionsPage';
const pages: Record<string, ComponentType> = {
  general: GeneralPage,
  appearance: AppearancePage,
  assets: LibraryPage,
  connections: ConnectionsPage,
  units: UnitsPage,
  defaults: DefaultsPage,
  drawings: DrawingsPage,
  files: FilesPage,
  keyboard: KeyboardPage,
  canvas: CanvasPage,
  collaboration: CollaborationPage,
  exchange: ExportPage,
  privacy: PrivacyPage,
  performance: PerformancePage,
  about: AboutPage,
  'developer-tickets': lazy(() => import('../developer/tickets/TicketsPage')),
  'developer-components': lazy(() => import('../developer/components/ComponentsPage')),
};
interface Props {
  services: SettingsServices;
  tab?: string;
  selectTab?: (id: string) => void;
}
/** Pages at the left, what you can change beside them, and what it makes on the table. */
export function SettingsPage({
  services,
  tab: chosenTab,
  selectTab,
}: Props): ReactElement {
  const [ownTab, setOwnTab] = useState('general');
  const { developerMode } = usePreferences();
  const tab = visibleSettingsTab(chosenTab ?? ownTab, developerMode);
  const Shown = pages[tab] ?? GeneralPage;
  return (
    <SettingsServicesContext value={services}>
      <div className="settings-page">
        <SettingsNavigation
          tab={tab}
          select={selectTab ?? setOwnTab}
          developerMode={developerMode}
        />
        <BarNotice />
        <PageBoundary key={tab}>
          <Suspense fallback={<Loading />}>
            <Shown />
          </Suspense>
        </PageBoundary>
      </div>
    </SettingsServicesContext>
  );
}
/** The latest message, in the app bar. */
function BarNotice(): ReactNode {
  const text = useSyncExternalStore(notice.subscribe, notice.get, notice.get);
  return useSettingsServices().bar(
    <span className="settings-notice" role="status">
      {text}
    </span>,
  );
}
function Loading(): ReactElement {
  return (
    <main id="main-content" className="settings-main" aria-label="Loading">
      <p className="settings-form" role="status">
        Loading…
      </p>
    </main>
  );
}
/** One page that fails must not take the others with it. */
class PageBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  override state = { failed: false };
  static getDerivedStateFromError(): { failed: boolean } {
    return { failed: true };
  }
  override render(): ReactNode {
    if (!this.state.failed) return this.props.children;
    return (
      <main id="main-content" className="settings-main" aria-label="Page not shown">
        <div className="settings-form">
          <StatusMessage error>
            This page could not be shown. Reload Home to try again. Your project is not
            affected.
          </StatusMessage>
        </div>
      </main>
    );
  }
}
