import { doorwayAdded } from '@house/editor-state';
import type { EditorStore, Element } from '@house/editor-state';
import { issueBuildingCommand } from '@house/editor-react';
import {
  openingDestination,
  wallLength,
  wallOpenings,
  walls,
} from '@house/project-model';
import type { Wall } from '@house/project-model';
type Store = Pick<EditorStore, 'dispatch' | 'getState'>;
/** Runs something that may add one element. Returns the id of the new element. */
function addedBy(store: Store, run: () => void): string | undefined {
  const before = new Set(store.getState().workspace.elements.map((e) => e.id));
  run();
  return store.getState().workspace.elements.find((e) => !before.has(e.id))?.id;
}
/** Puts a door in the first free stretch of wall of a room; nothing when all are full. */
export function addDoor(store: Store, room: Element): string | undefined {
  const { building, revision } = store.getState().workspace;
  return addedBy(store, () => {
    if (building)
      issueBuildingCommand(store, revision, { type: 'doorway', roomId: room.id }, true);
    else store.dispatch(doorwayAdded(room.id));
  });
}
/** The walls of a room, best for a window first: to the open air, few openings, long. */
export function windowWalls(room: Element, all: Element[]): Wall[] {
  const worth = (wall: Wall): [number, number, number] => {
    const width = wallLength(room, wall);
    const beyond = openingDestination(room, { wall, offset: 0, width }, all);
    return [beyond ? 1 : 0, wallOpenings(room, wall, all).length, -width];
  };
  return [...walls].sort((a, b) => {
    const [first, second] = [worth(a), worth(b)];
    const place = first.findIndex((value, i) => value !== second[i]);
    return (first[place] ?? 0) - (second[place] ?? 0);
  });
}
/** Puts a window in the best wall that has room for it. */
export function addWindow(store: Store, room: Element): string | undefined {
  const { elements, revision } = store.getState().workspace;
  for (const wall of windowWalls(room, elements)) {
    const command = { type: 'window' as const, roomId: room.id, wall };
    const id = addedBy(store, () => {
      issueBuildingCommand(store, revision, command, true);
    });
    if (id) return id;
  }
  return undefined;
}
