import { Button } from '@house/ui';
import { useState } from 'react';
import type { ReactElement } from 'react';
import { settingsSections } from '../registry/settings-data';
import { SettingsContent } from './SettingsContent';
import { SettingsNavigation } from '../navigation/SettingsNavigation';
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
  const tab = controlledTab ?? localTab;
  const section = settingsSections.find((item): boolean => item.id === tab);
  return (
    <div className="settings-page">
      <div className="settings-layout">
        <SettingsNavigation tab={tab} select={selectTab ?? setTab} />
        <div className="settings-main-column">
          {section && <SettingsContent key={tab} section={section} />}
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
