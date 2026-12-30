import { useState } from 'react';
import type { ReactElement } from 'react';
import { changeAppSession } from '@house/editor-react';
import { Button, Icon } from '@house/ui';
import { NewProjectDialog } from '../home/NewProjectDialog';
/** For Settings: the dialog of the Projects page, then the new project in Design. */
export function NewProject(): ReactElement {
  const [shown, setShown] = useState(false);
  return (
    <>
      <Button
        variant="default"
        onClick={(): void => {
          setShown(true);
        }}
      >
        <Icon name="add" />
        New project
      </Button>
      {shown && (
        <NewProjectDialog
          close={(): void => {
            setShown(false);
          }}
          created={(): void => {
            changeAppSession({ page: 'design' });
          }}
        />
      )}
    </>
  );
}
