import { useState } from 'react';
import type { ReactElement } from 'react';
import { ConfirmationDialog, Button, Icon } from '@house/ui';
import { NewProject } from './projects/NewProject';
import { ProjectFiles } from './projects/ProjectFiles';
export function HomeActions({ openProject }: { openProject: () => void }): ReactElement {
  const [dialog, setDialog] = useState<'open' | 'new' | null>(null);
  return (
    <div className="home-actions">
      <Button
        type="button"
        onClick={(): void => {
          setDialog('open');
        }}
      >
        <Icon name="open" />
        Open project
      </Button>
      <Button
        type="button"
        variant="default"
        className="primary"
        onClick={(): void => {
          setDialog('new');
        }}
      >
        <Icon name="add" />
        New project
      </Button>
      {dialog && (
        <ConfirmationDialog
          title={dialog === 'new' ? 'New project' : 'Open project'}
          close={(): void => {
            setDialog(null);
          }}
        >
          {dialog === 'new' ? (
            <NewProject onCreated={openProject} />
          ) : (
            <ProjectFiles onOpened={openProject} />
          )}
        </ConfirmationDialog>
      )}
    </div>
  );
}
