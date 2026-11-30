import { useState } from 'react';
import type { Element } from '@house/editor-state';
import { elementChanged } from '@house/editor-state';
import { projectFileSchema, changedElements, resolveOpening } from '@house/project-model';
import type { Opening } from '@house/project-model';
import { useWorkspace, useEditorDispatch } from '@house/editor-react';
interface OpeningEdit {
  error: string;
  rooms: Element[];
  readOnly: boolean;
  change: (update: Partial<Opening>) => void;
  host: (id: string) => void;
}
export function useOpeningEdit(element: Element): OpeningEdit {
  const state = useWorkspace();
  const dispatch = useEditorDispatch();
  const [error, setError] = useState('');
  function commit(opening: Opening): void {
    const next = resolveOpening({ ...element, opening }, state.elements);
    if (
      !projectFileSchema.safeParse({
        version: 1,
        name: 'Door edit',
        building: state.building,
        elements: changedElements(state.elements, next),
      }).success
    ) {
      setError('Opening must fit its wall, ceiling and neighboring openings.');
      return;
    }
    dispatch(elementChanged(next));
    setError('');
  }
  function host(id: string): void {
    const room = state.elements.find((e): boolean => e.id === id && e.kind === 'room');
    if (room)
      commit({
        roomId: id,
        wall: 'north',
        offset: Math.max(0, (room.width - element.width) / 2),
        height: Math.min(2.1, (room.height ?? 2.8) - 0.1),
        hinge: 'left',
        swing: 'in',
      });
  }
  return {
    error,
    rooms: state.elements.filter(
      (e): boolean =>
        e.kind === 'room' && (e.levelId ?? 'G') === (element.levelId ?? 'G'),
    ),
    readOnly: state.readOnly,
    change: (update): void => {
      if (element.opening) commit({ ...element.opening, ...update });
    },
    host,
  };
}
