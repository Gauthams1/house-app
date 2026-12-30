import { activeLevelChanged } from '@house/editor-state';
import type { BuildingCommand } from '@house/project-model';
import {
  changeAppSession,
  notify,
  useBuildingCommand,
  useEditorStore,
} from '@house/editor-react';
export interface FloorActions {
  /** Adds one or more floors and shows the new one. */
  add: (command: BuildingCommand) => void;
  rename: (name: string) => void;
  /** Deletes the current floor, with what stands on it or after moving that away. */
  remove: (moveTo: string) => void;
}
/** What the menu does with the current floor. A reason why it can't is said at once. */
export function useFloorActions(): FloorActions {
  const store = useEditorStore();
  const issue = useBuildingCommand();
  const run = (command: BuildingCommand): boolean => {
    const reason = issue(command, true);
    if (reason) notify(reason);
    return !reason;
  };
  const show = (floor: string): void => {
    store.dispatch(activeLevelChanged(floor));
    changeAppSession({ selected: '' });
  };
  const current = (): { id: string; name: string } | undefined => {
    const { building, activeLevel } = store.getState().workspace;
    return building?.levels.find((l) => l.id === activeLevel);
  };
  return {
    add: (command): void => {
      const known = new Set(store.getState().workspace.building?.levels.map((l) => l.id));
      if (!run(command)) return;
      const { building } = store.getState().workspace;
      const added = building?.levels.find((l) => !known.has(l.id));
      if (added) show(added.id);
    },
    rename: (name): void => {
      const { building, activeLevel } = store.getState().workspace;
      const level = building?.levels.find((l) => l.id === activeLevel);
      if (level && level.name !== name)
        run({ type: 'level-edit', level: { ...level, name } });
    },
    remove: (moveTo): void => {
      const floor = current();
      if (!floor) return;
      const reassign = moveTo ? { reassign: moveTo } : {};
      if (!run({ type: 'level-delete', id: floor.id, ...reassign })) return;
      show(moveTo || 'G');
      notify(`${floor.name} deleted.`, { undo: true });
    },
  };
}
