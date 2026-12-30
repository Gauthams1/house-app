import { createContext, use, useState } from 'react';
import type { ReactElement, ReactNode } from 'react';
import type { Element, Preferences } from '@house/editor-state';
import { usePreferences, useWorkspace } from '@house/editor-react';
import type { Surroundings } from './footprint-ranges';
import { useElementEdit } from './useElementEdit';
import type { Change } from './useElementEdit';
interface Selected extends Surroundings {
  element: Element;
  preferences: Preferences;
  readOnly: boolean;
  edit: (change: Change) => string;
}
const Context = createContext<Selected | null>(null);
/** The element that the fields around you belong to. */
export function useSelected(): Selected {
  const selected = use(Context);
  if (!selected) throw new Error('Fields need a selected element around them.');
  return selected;
}
interface Props {
  element: Element;
  children: ReactNode;
}
export function SelectedElement({ element, children }: Props): ReactElement {
  const { elements, building, readOnly } = useWorkspace();
  const preferences = usePreferences();
  const edit = useElementEdit(element.id);
  return (
    <Context value={{ element, elements, building, preferences, readOnly, edit }}>
      {children}
    </Context>
  );
}
interface Attempt {
  problem: string;
  attempt: (run: () => string) => void;
}
/** Keeps why something did not work, until the element changes or it is tried again. */
export function useAttempt(): Attempt {
  const { element } = useSelected();
  const [last, setLast] = useState<{ element: Element; problem: string }>();
  return {
    problem: last?.element === element ? last.problem : '',
    attempt: (run): void => {
      setLast({ element, problem: run() });
    },
  };
}
