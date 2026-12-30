import { useState } from 'react';
import type { RefObject } from 'react';
import type { Element } from '@house/editor-state';
import { issueBuildingCommand, useEditorStore, useWorkspace } from '@house/editor-react';
import type { BuildingCommand } from '@house/project-model';
import { focusHeading } from '../panel/focus-heading';
import { previewCommand } from './command-preview';
import type { CommandPreview } from './command-preview';
export interface StagedCommand {
  preview: CommandPreview | undefined;
  /** The project changed after the preview was made. */
  stale: boolean;
  stage: (command: BuildingCommand) => void;
  /** Forgets the preview because something else was entered. */
  drop: () => void;
  apply: () => void;
  cancel: () => void;
}
/**
 * Shows what a command would change before it is applied as one step of Undo. The part of
 * the panel around it gets the focus when Apply and Cancel are gone.
 */
export function useCommandPreview(part: RefObject<HTMLElement | null>): StagedCommand {
  const { elements, building } = useWorkspace();
  const store = useEditorStore();
  const [staged, setStaged] = useState<{ on: Element[]; preview: CommandPreview }>();
  const drop = (): void => {
    setStaged(undefined);
  };
  const close = (): void => {
    drop();
    // Applying may take the whole part away; then the name is the nearest place.
    requestAnimationFrame((): void => {
      if (part.current) part.current.focus();
      else focusHeading();
    });
  };
  return {
    preview: staged?.preview,
    stale: staged !== undefined && staged.on !== elements,
    drop,
    stage: (command): void => {
      const file = { version: 1 as const, name: 'Preview', elements, building };
      setStaged({ on: elements, preview: previewCommand(file, command) });
    },
    apply: (): void => {
      if (!staged) return;
      const { command } = staged.preview;
      const { revision } = store.getState().workspace;
      const problem = issueBuildingCommand(store, revision, command, true);
      if (problem) setStaged({ on: elements, preview: { ...staged.preview, problem } });
      else close();
    },
    cancel: close,
  };
}
