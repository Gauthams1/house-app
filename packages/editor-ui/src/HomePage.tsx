import { Button, Icon } from '@house/ui';
import type { ReactElement } from 'react';
import { ProjectGrid } from './projects/ProjectGrid';
import { HomeActions } from './HomeActions';
interface Props {
  openSettings: () => void;
  openProject: () => void;
}
export function HomePage({ openProject, openSettings }: Props): ReactElement {
  return (
    <main className="home-content" id="main-content">
      <div className="home-heading">
        <div className="home-intro">
          <small className="eyebrow">Your practice</small>
          <h1>Your projects</h1>
          <p>Pick up where you left off, or start a new house.</p>
        </div>
        <HomeActions openProject={openProject} />
      </div>
      <ProjectGrid onOpened={openProject} />
      <div className="home-links">
        <Button type="button" onClick={openSettings}>
          <Icon name="settings" />
          Project defaults & settings
        </Button>
        <small>
          Projects on this device · portable files in Settings → Files & recovery
        </small>
      </div>
    </main>
  );
}
