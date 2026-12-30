import { Button } from '@house/ui';
import { lazy, Suspense, useState } from 'react';
import { usePreferences } from '@house/editor-react';
import type { ReactElement } from 'react';
import { settingsSections } from '../registry/settings-data';
import { SettingsContent } from './SettingsContent';
import { SettingsNavigation } from '../navigation/SettingsNavigation';
import { visibleSettingsTab } from '../registry/developer-sections';
import { DeveloperBoundary } from '../developer/DeveloperBoundary';
const DeveloperPage = lazy(() => import('../developer/DeveloperPage'));
interface Props {
  tab?: string;
  selectTab?: (id: string) => void;
  goHome: () => void;
  openProject: () => void;
}
export function SettingsLayout({
  goHome,
  openProject,
  tab: controlledTab,
  selectTab,
}: Props): ReactElement {
  const [localTab, setTab] = useState('general');
  const { developerMode } = usePreferences();
  const tab = visibleSettingsTab(controlledTab ?? localTab, developerMode);
  const section = settingsSections.find((item): boolean => item.id === tab);
  return (
    <div className="settings-page">
      <div className="settings-layout">
        <SettingsNavigation
          tab={tab}
          select={selectTab ?? setTab}
          developerMode={developerMode}
        />
        <div className="settings-main-column">
          {section && <SettingsContent key={tab} section={section} />}
          {!section && developerMode && (
            <DeveloperBoundary key={tab}>
              <Suspense fallback={<DeveloperLoading />}>
                <DeveloperPage tab={tab} />
              </Suspense>
            </DeveloperBoundary>
          )}
          <footer className="settings-footer">
            <Button type="button" onClick={goHome}>
              Home
            </Button>
            <span>Preferences saved on this device</span>
            <Button type="button" onClick={openProject}>
              Return to Design
            </Button>
          </footer>
        </div>
      </div>
    </div>
  );
}
function DeveloperLoading(): ReactElement {
  return (
    <main id="main-content" className="settings-content" aria-label="Developer tools">
      <p role="status">Loading developer tools…</p>
    </main>
  );
}
