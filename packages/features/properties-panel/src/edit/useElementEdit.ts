import { elementChanged } from '@house/editor-state';
import type { Element } from '@house/editor-state';
import {
  issueBuildingCommand,
  lengthLabel,
  useEditorStore,
  usePreferences,
} from '@house/editor-react';
import { editRefusal } from './edit-refusal';
/** Makes the edited element out of the current one, or says why that is not possible. */
export type Change = (e: Element, all: Element[]) => Element | string;
/**
 * Edits one element as one step of Undo. Reads the document at that moment, so edits in
 * quick succession never overwrite each other. Returns why it was refused, or nothing.
 */
export function useElementEdit(id: string): (change: Change) => string {
  const store = useEditorStore();
  const preferences = usePreferences();
  return (change): string => {
    const { elements, building, revision } = store.getState().workspace;
    const element = elements.find((e): boolean => e.id === id);
    if (!element) return 'This element is no longer in the project.';
    const next = change(element, elements);
    if (typeof next === 'string') return next;
    const reason = editRefusal(next, { elements, building }, (metres) =>
      lengthLabel(metres, preferences),
    );
    if (reason) return reason;
    if (building)
      return issueBuildingCommand(
        store,
        revision,
        { type: 'element', element: next },
        true,
      );
    store.dispatch(elementChanged(next));
    return '';
  };
}
