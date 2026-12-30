import { ProjectFileController } from './files/ProjectFileController';
import { UiTheme } from '@house/ui';
import { AppBar } from './bar/AppBar';
import { BarSlotContext } from './bar/BarSlot';
import { appSession, subscribeAppSession, changeAppSession } from '@house/editor-react';
import { useState, useSyncExternalStore } from 'react';
import type { ReactElement } from 'react';
import { useSelector } from 'react-redux';
import type { RootState } from '@house/editor-state';
import { SettingsPage } from '@house/settings';
import { settingsServices } from './settings-adapters/SettingsAdapters';
import { HomePage } from './HomePage';
import { WorkspaceRoute } from './WorkspaceRoute';
import { activeProjectId, subscribeProjects } from './projects/project-library';
export function App(): ReactElement {
  const projectId = useSyncExternalStore(subscribeProjects, activeProjectId);
  const theme = useSelector(
    (state: RootState): RootState['ui']['theme'] => state.ui.theme,
  );
  const { page } = useSyncExternalStore(subscribeAppSession, appSession);
  const [slot, setSlot] = useState<HTMLElement | null>(null);
  const setPage = (next: typeof page): void => {
    changeAppSession({ page: next });
  };
  return (
    <div className="app" data-theme={theme}>
      <UiTheme theme={theme} />
      {window.houseDesktop?.files && <ProjectFileController />}
      <AppBar
        page={page}
        slot={setSlot}
        navigate={(next): void => {
          setPage(next === 'design' && !projectId ? 'home' : next);
        }}
      />
      <BarSlotContext value={slot}>
        {page === 'home' && (
          <HomePage
            openSettings={(): void => {
              setPage('settings');
            }}
            openProject={(): void => {
              setPage('design');
            }}
          />
        )}
        {page === 'settings' && <AppSettings navigate={setPage} />}
        {projectId && (
          <WorkspaceRoute
            key={projectId}
            hidden={page !== 'design'}
            openSettings={(): void => {
              setPage('settings');
            }}
          />
        )}
      </BarSlotContext>
    </div>
  );
}

function AppSettings({
  navigate,
}: {
  navigate: (page: 'home' | 'design' | 'settings') => void;
}): ReactElement {
  const { tab } = useSyncExternalStore(subscribeAppSession, appSession);
  return (
    <SettingsPage
      services={settingsServices}
      tab={tab}
      selectTab={(next): void => {
        changeAppSession({ tab: next });
      }}
      goHome={(): void => {
        navigate('home');
      }}
      openProject={(): void => {
        navigate('design');
      }}
    />
  );
}
