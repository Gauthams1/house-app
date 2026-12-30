import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { editUndone, elementDeleted, preferencesChanged } from '@house/editor-state';
import { createRendererStore } from './rendererStore';
import { MemoryStorage } from './projects/storage-fixture';
import {
  checkpoints,
  clearRecovery,
  earlierVersions,
  recoveredProject,
} from './projects/recovery-storage';
import {
  currentProject,
  loadProject,
  openSavedProject,
} from './projects/project-transfer';
import { activeProjectId } from './projects/project-library';
import { restoreVersion } from './projects/restore-version';
import { drawingSvg, scheduleCsv } from './drawings/export-project';
import { planBounds } from '@house/plan-view';
import { areaLabel, lengthLabel } from '@house/editor-react';
beforeEach((): void => {
  vi.stubGlobal('localStorage', new MemoryStorage());
  vi.stubGlobal('window', {});
});
afterEach((): void => {
  vi.unstubAllGlobals();
});
it('persists edits and restores them after app restart', (): void => {
  const first = createRendererStore();
  first.dispatch(elementDeleted('F01'));
  const restarted = createRendererStore();
  expect(restarted.getState().workspace.elements).toHaveLength(8);
  expect(checkpoints()).toHaveLength(1);
});
it('keeps recovery bounded and restores a previous checkpoint', (): void => {
  const store = createRendererStore();
  store.dispatch(
    preferencesChanged({ ...store.getState().preferences, recoveryCount: 1 }),
  );
  store.dispatch(elementDeleted('F01'));
  const [previous] = earlierVersions();
  if (!previous) throw new Error('Missing version');
  expect(restoreVersion(store, previous).restored).toBe(true);
  expect(store.getState().workspace.elements).toHaveLength(9);
  expect(restoreVersion(store, previous).restored).toBe(false);
  store.dispatch(editUndone());
  expect(store.getState().workspace.elements).toHaveLength(8);
});
it('disables and clears recovery when privacy preference changes', (): void => {
  const store = createRendererStore();
  store.dispatch(
    preferencesChanged({ ...store.getState().preferences, localRecovery: false }),
  );
  store.dispatch(elementDeleted('F01'));
  expect(recoveredProject()).toBeUndefined();
  clearRecovery();
});
it('enforces reviewer role through renderer preference propagation', (): void => {
  const store = createRendererStore();
  store.dispatch(
    preferencesChanged({ ...store.getState().preferences, role: 'reviewer' }),
  );
  store.dispatch(elementDeleted('R01'));
  expect(store.getState().workspace.elements).toHaveLength(9);
});
it('retains the current model when an import is invalid', (): void => {
  const store = createRendererStore();
  expect((): void => {
    loadProject(store, '{bad');
  }).toThrow();
  expect(store.getState().workspace.elements).toHaveLength(9);
});
it('exports the open floor to scale, with escaped project names', async (): Promise<void> => {
  const store = createRendererStore();
  const file = { ...currentProject(store), name: '<House & studio>' };
  const svg = await drawingSvg(file, {
    ...store.getState().preferences,
    sheet: 'A4',
    scale: '50',
  });
  expect(svg).toContain('width="297mm"');
  expect(svg).toContain('&lt;House &amp; studio&gt;');
  // The courtyard house is too deep for A4 at 1:50.
  expect(svg).toContain('>1:75</text>');
  expect(scheduleCsv(file)).toContain('width_m');
});
it('converts length and area with selected precision without mutating SI geometry', (): void => {
  const p = {
    ...createRendererStore().getState().preferences,
    units: 'ft' as const,
    precision: '2' as const,
  };
  expect(lengthLabel(1, p)).toBe('3.28 ft');
  expect(areaLabel(1, p)).toBe('10.76 ft²');
});

it('opens projects atomically while keeping the previous project in the library', (): void => {
  const store = createRendererStore();
  const previous = currentProject(store);
  const previousId = activeProjectId();
  loadProject(
    store,
    JSON.stringify({ ...previous, name: 'Imported house', elements: [] }),
  );
  openSavedProject(store, previousId);
  expect(currentProject(store)).toEqual(previous);
});

it('goes on with the open project while the saved library cannot be read', (): void => {
  localStorage.setItem('house-project-library-v2', '{broken');
  const store = createRendererStore();
  const before = currentProject(store);
  openSavedProject(store, activeProjectId());
  expect(currentProject(store)).toEqual(before);
});

it('dimension bounds follow new or resized rooms rather than the seed envelope', (): void => {
  const file = currentProject(createRendererStore());
  expect(planBounds(file.elements)).toMatchObject({ width: 12, depth: 8 });
  const room = file.elements[0];
  if (!room) throw new Error('Missing room');
  expect(planBounds([{ ...room, width: 8, depth: 3 }])).toMatchObject({
    width: 8,
    depth: 3,
  });
});

it('recovers a valid model even if saved preferences are corrupted', (): void => {
  const store = createRendererStore();
  store.dispatch(elementDeleted('F01'));
  localStorage.setItem('house-preferences', '{invalid');
  expect(createRendererStore().getState().workspace.elements).toHaveLength(8);
});
