import { Component, lazy, Suspense, useState, useSyncExternalStore } from 'react';
import type { ReactElement, ReactNode } from 'react';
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
const DeveloperPage = lazy(() => import('../developer/DeveloperPage'));
const pages: Record<string, () => ReactElement> = {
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
  const Shown = pages[tab];
  return (
    <SettingsServicesContext value={services}>
      <div className="settings-page">
        <SettingsNavigation
          tab={tab}
          select={selectTab ?? setOwnTab}
          developerMode={developerMode}
        />
        <BarNotice />
        {Shown ? (
          <Shown />
        ) : (
          <DeveloperBoundary key={tab}>
            <Suspense fallback={<Loading />}>
              <DeveloperPage tab={tab} />
            </Suspense>
          </DeveloperBoundary>
        )}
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
    <main id="main-content" className="settings-main" aria-label="Developer tools">
      <p className="settings-form" role="status">
        Loading…
      </p>
    </main>
  );
}
/** Tickets are read from files: a broken one must not take Settings down with it. */
class DeveloperBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  override state = { failed: false };
  static getDerivedStateFromError(): { failed: boolean } {
    return { failed: true };
  }
  override render(): ReactNode {
    return this.state.failed ? (
      <main id="main-content" className="settings-main" aria-label="Developer tools">
        <div className="settings-form">
          <StatusMessage error>
            Developer tools could not load. Check the ticket files, then reload Home.
          </StatusMessage>
        </div>
      </main>
    ) : (
      this.props.children
    );
  }
}
