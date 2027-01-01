import { useState } from 'react';
import type { ReactElement } from 'react';
import { useStore } from 'react-redux';
import { changeAppSession } from '@house/editor-react';
import type { RootState } from '@house/editor-state';
import { NewProjectDialog } from '../home/NewProjectDialog';
import { useNativeFiles } from './useNativeFiles';
import { FileSwitchPrompt } from './FileSwitchPrompt';
import { useMenuOffer } from './menu-offer';
import { useFileMenuEvents } from './useFileEvents';
import { useFileAutosave, useFileChanges, useFileLocation } from './useProjectFile';
/** What the desktop app does with projects and their files, whatever page is on screen. */
export function ProjectFileController(): ReactElement | null {
  const store = useStore<RootState>();
  const files = useNativeFiles();
  const [creating, setCreating] = useState(false);
  useFileLocation(store, files.id);
  useFileChanges(files);
  useFileAutosave(store, files);
  // First the ear, then the word: what waits for the page comes as soon as it offers.
  useFileMenuEvents(store, () => {
    setCreating(true);
  });
  useMenuOffer(store);
  if (files.prompt) return <FileSwitchPrompt files={files} />;
  return creating ? <NewFromMenu close={setCreating} /> : null;
}
function NewFromMenu({ close }: { close: (open: false) => void }): ReactElement {
  const done = (): void => {
    close(false);
  };
  return (
    <NewProjectDialog
      close={done}
      created={(): void => {
        done();
        changeAppSession({ page: 'design' });
      }}
    />
  );
}
