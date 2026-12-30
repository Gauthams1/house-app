import type { ReactElement } from 'react';
import { commandErrorCleared, elementDeleted } from '@house/editor-state';
import type { EditorStore, Element } from '@house/editor-state';
import { useEditorStore } from '@house/editor-react';
import { Button, Icon, Problem } from '@house/ui';
import { useAttempt, useSelected } from '../edit/SelectedElement';
/** Deletes an element, or says what still needs it. */
function remove(store: EditorStore, element: Element): string {
  const { elements } = store.getState().workspace;
  const attached = elements.filter((e) => e.attachment?.hostId === element.id);
  if (attached.length)
    return `Still attached to it: ${attached.map((e) => e.name).join(', ')}. Detach them first.`;
  if (element.wallBindings)
    return 'Its walls are elements of their own, so this room can’t be deleted.';
  const bound = elements.some((e) =>
    [...Object.values(e.wallBindings ?? {}), e.opening?.hostWallId].includes(element.id),
  );
  if (bound) return 'Rooms, doors or windows still use this wall.';
  store.dispatch(elementDeleted(element.id));
  const problem = store.getState().workspace.commandError;
  if (problem) store.dispatch(commandErrorCleared());
  return problem;
}
/** Focuses the panel afterwards: the button that had the focus is gone. */
export function DeleteElement({ done }: { done: () => void }): ReactElement | null {
  const { element, readOnly } = useSelected();
  const { problem, attempt } = useAttempt();
  const store = useEditorStore();
  if (readOnly) return null;
  return (
    <div className="sel-delete">
      <Button
        variant="destructive"
        onClick={(): void => {
          attempt((): string => {
            const reason = remove(store, element);
            if (!reason) done();
            return reason;
          });
        }}
      >
        <Icon name="delete" />
        Delete
      </Button>
      <Problem text={problem} />
    </div>
  );
}
