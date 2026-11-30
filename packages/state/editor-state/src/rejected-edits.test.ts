import { expect, it } from 'vitest';
import fixture from '@house/project-model/examples/test-mcp.house.json?raw';
import {
  buildingCommandIssued,
  commandErrorCleared,
  commandMessage,
  createEditorStore,
  editUndone,
  elementChanged,
  invalidElementReason,
  projectFileOpened,
  workspacePolicyChanged,
} from './index';
import type { EditorStore, Element } from './index';
import { parseProject } from '@house/project-model';
import type { BuildingCommand } from '@house/project-model';
function open(): EditorStore {
  const store = createEditorStore();
  store.dispatch(projectFileOpened(parseProject(fixture)));
  return store;
}
function issue(store: EditorStore, command: BuildingCommand, behind = 0): void {
  const revision = store.getState().workspace.revision - behind;
  store.dispatch(buildingCommandIssued({ revision, command }));
}
interface Frozen {
  building: unknown;
  past: number;
}
function frozen(text: string): Frozen {
  return JSON.parse(text) as Frozen;
}
function snapshot(store: EditorStore): string {
  const { elements, building, past, future, revision } = store.getState().workspace;
  return JSON.stringify({
    elements,
    building,
    past: past.length,
    future: future.length,
    revision,
  });
}
function groundRoom(store: EditorStore): Element {
  const room = store
    .getState()
    .workspace.elements.find((e): boolean => e.kind === 'room' && e.levelId === 'G');
  if (!room) throw new Error('fixture has no ground room');
  return room;
}
function plotWith(store: EditorStore, change: object): BuildingCommand {
  const plot = store.getState().workspace.building?.plot;
  if (!plot) throw new Error('fixture has no plot');
  return { type: 'plot', plot: { ...plot, ...change } };
}
it('refuses an outside-footprint plot edit with a reason and keeps document and history', (): void => {
  const store = open();
  const before = snapshot(store);
  issue(store, plotWith(store, { width: 5 }));
  expect(store.getState().workspace.commandError).toBe(
    'House footprint must stay inside the plot setbacks.',
  );
  expect(snapshot(store)).toBe(before);
});
it('names the offending field instead of exposing raw schema JSON', (): void => {
  const store = open();
  const before = snapshot(store);
  issue(store, plotWith(store, { north: 400 }));
  expect(store.getState().workspace.commandError).toBe('Plot north must be at most 360.');
  expect(snapshot(store)).toBe(before);
});
it('refuses non-finite and empty-derived plot values without consuming history', (): void => {
  const store = open();
  const before = snapshot(store);
  issue(store, plotWith(store, { width: Number.NaN }));
  expect(store.getState().workspace.commandError).not.toBe('');
  expect(snapshot(store)).toBe(before);
  issue(store, {
    type: 'footprint',
    footprint: { x: 1, y: 1, width: 0, depth: 0, rotation: 0 },
  });
  expect(store.getState().workspace.commandError).not.toBe('');
  expect(snapshot(store)).toBe(before);
});
it('refuses a stale revision and keeps the committed document', (): void => {
  const store = open();
  issue(store, plotWith(store, { rear: 2.5 }));
  const before = snapshot(store);
  issue(store, plotWith(store, { rear: 3 }), 1);
  expect(store.getState().workspace.commandError).toBe(
    'This edit is read-only or based on an older revision.',
  );
  expect(snapshot(store)).toBe(before);
});
it('refuses edits while reviewing and records an identical edit as nothing', (): void => {
  const store = open();
  const before = snapshot(store);
  issue(store, plotWith(store, {}));
  expect(store.getState().workspace.commandError).toBe('');
  expect(snapshot(store)).toBe(before);
  store.dispatch(workspacePolicyChanged({ limit: 50, readOnly: true }));
  const reviewing = snapshot(store);
  issue(store, plotWith(store, { rear: 4 }));
  expect(store.getState().workspace.commandError).not.toBe('');
  expect(snapshot(store)).toBe(reviewing);
});
it('applies an accepted plot edit as exactly one undo entry', (): void => {
  const store = open();
  const before = snapshot(store);
  issue(store, plotWith(store, { rear: 2.5 }));
  expect(store.getState().workspace.past).toHaveLength(1);
  expect(store.getState().workspace.building?.plot.rear).toBe(2.5);
  store.dispatch(editUndone());
  expect(frozen(snapshot(store)).building).toEqual(frozen(before).building);
});
it('refuses invalid, empty and no-op object edits without consuming history', (): void => {
  const store = open();
  const room = groundRoom(store);
  const before = snapshot(store);
  for (const change of [
    { width: 0 },
    { width: Number.NaN },
    { depth: -1 },
    { x: 500 },
    { name: '' },
  ])
    store.dispatch(elementChanged({ ...room, ...change }));
  store.dispatch(elementChanged(room));
  expect(snapshot(store)).toBe(before);
});
it('commits a valid object edit once and restores it by undo', (): void => {
  const store = open();
  const room = groundRoom(store);
  store.dispatch(elementChanged({ ...room, name: 'Renamed hall' }));
  expect(store.getState().workspace.past).toHaveLength(1);
  store.dispatch(editUndone());
  expect(groundRoom(store).name).toBe(room.name);
});
it('clears the banner without touching the document, history or revision', (): void => {
  const store = open();
  issue(store, plotWith(store, { width: 5 }));
  const before = frozen(snapshot(store));
  store.dispatch(commandErrorCleared());
  expect(store.getState().workspace.commandError).toBe('');
  expect(frozen(snapshot(store))).toEqual(before);
});
it('explains which object field is invalid, in the caller’s units', (): void => {
  const room = groundRoom(open());
  expect(invalidElementReason(room)).toBe('');
  expect(invalidElementReason({ ...room, name: '  ' })).toBe('Enter a name.');
  expect(invalidElementReason({ ...room, width: 0 })).toBe(
    'Width must be greater than 0 m.',
  );
  expect(invalidElementReason({ ...room, depth: 25 })).toBe('Depth can be at most 20 m.');
  expect(invalidElementReason({ ...room, x: -101 })).toBe(
    'X position must stay within ±100 m of the origin.',
  );
  expect(invalidElementReason({ ...room, rotation: Number.NaN })).toBe(
    'Rotation needs a finite number.',
  );
  expect(
    invalidElementReason({ ...room, depth: 25 }, (m) => `${String(m * 1000)} mm`),
  ).toBe('Depth can be at most 20000 mm.');
});
it('keeps plain error messages and summarises schema issues', (): void => {
  expect(commandMessage(new Error('Element no longer exists.'), 'x')).toBe(
    'Element no longer exists.',
  );
  expect(commandMessage('boom', 'Invalid building edit.')).toBe('Invalid building edit.');
  expect(
    commandMessage(
      {
        issues: [
          {
            code: 'too_small',
            minimum: 0,
            inclusive: false,
            path: ['building', 'plot', 'width'],
          },
        ],
      },
      'x',
    ),
  ).toBe('Plot width must be greater than 0.');
});
