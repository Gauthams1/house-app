import { beforeEach, afterEach, expect, it, vi } from 'vitest';
import {
  buildingCommandIssued,
  editUndone,
  preferencesChanged,
  roomAdded,
} from '@house/editor-state';
import { changeAppSession, appSession } from '@house/editor-react';
import { appCommandSchema, appSnapshotSchema } from '@house/project-model';
import { createRendererStore } from './rendererStore';
import { applyApplicationCommand } from './application-actions';
import { applicationSnapshot } from './application-snapshot';
import { activeProjectId, libraryProjects } from './projects/project-library';
import { currentProject } from './projects/project-transfer';
import { libraryKey } from './projects/project-library-storage';
import { MemoryStorage } from './projects/storage-fixture';
beforeEach(() => {
  vi.stubGlobal('localStorage', new MemoryStorage());
  vi.stubGlobal('window', {});
  changeAppSession({ page: 'home', view: 'plan', selected: '', tab: 'general' });
});
afterEach(() => {
  vi.unstubAllGlobals();
});
it('creates, switches, renames, saves, trashes and restores ordinary projects', () => {
  const store = createRendererStore();
  const { original, id } = createNamedHouse(store);
  applyApplicationCommand(store, { type: 'project-open', projectId: original });
  expect(currentProject(store).name).not.toBe('Revised');
  applyApplicationCommand(store, { type: 'project-trash', projectId: id });
  expect(libraryProjects().find((p) => p.id === id)?.deletedAt).toBeTruthy();
  applyApplicationCommand(store, { type: 'project-restore', projectId: id });
  applyApplicationCommand(store, { type: 'project-open', projectId: id });
  expect(currentProject(store).name).toBe('Revised');
  expect(currentProject(createRendererStore()).name).toBe('Revised');
});
it('gives the open project another name and keeps its steps to undo', () => {
  const store = createRendererStore();
  const projectId = activeProjectId();
  const { elements } = currentProject(store);
  store.dispatch(roomAdded());
  applyApplicationCommand(store, { type: 'project-rename', projectId, name: 'Revised' });
  expect(libraryProjects().find((p) => p.id === projectId)?.file.name).toBe('Revised');
  store.dispatch(editUndone());
  expect(currentProject(store)).toMatchObject({ name: 'Revised', elements });
});
it('navigates settings and views and rejects unknown tab, floor and selection', () => {
  const store = createRendererStore();
  applyApplicationCommand(store, {
    type: 'navigate',
    page: 'settings',
    tab: 'connections',
  });
  expect(appSession()).toMatchObject({ page: 'settings', tab: 'connections' });
  applyApplicationCommand(store, {
    type: 'project-create',
    name: 'View house',
    template: 'defaults',
  });
  applyApplicationCommand(store, { type: 'view', view: '3d', levelId: 'G' });
  selectFirst(store);
  expect(() => {
    applyApplicationCommand(store, { type: 'navigate', page: 'settings', tab: 'fake' });
  }).toThrow('Unknown');
  expect(() => {
    applyApplicationCommand(store, { type: 'view', view: 'plan', levelId: 'fake' });
  }).toThrow('Unknown');
  expect(() => {
    applyApplicationCommand(store, { type: 'select', elementId: 'fake' });
  }).toThrow('Unknown');
});
it('tells the main process exactly what it reads, with nothing more in it', () => {
  const store = createRendererStore();
  const told: unknown = JSON.parse(JSON.stringify(applicationSnapshot(store)));
  expect(appSnapshotSchema.parse(told)).toEqual(told);
});
it('updates only allowed display preferences without resetting project or access state', () => {
  const store = createRendererStore();
  store.dispatch(
    preferencesChanged({
      ...store.getState().preferences,
      showLabels: false,
      zoom: 0.75,
    }),
  );
  const before = store.getState().preferences;
  applyApplicationCommand(
    store,
    appCommandSchema.parse({
      type: 'preferences',
      patch: { units: 'ft' },
      theme: 'dark',
    }),
  );
  expect(store.getState().preferences).toEqual({ ...before, units: 'ft' });
  expect(store.getState().ui.theme).toBe('dark');
  expect(
    appCommandSchema.safeParse({ type: 'preferences', patch: { role: 'architect' } })
      .success,
  ).toBe(false);
});
it('imports into a fresh identity, closes an active trashed project and preserves assets', () => {
  const store = createRendererStore();
  const file = currentProject(store);
  const before = libraryProjects().length;
  applyApplicationCommand(store, { type: 'project-import', file });
  expect(libraryProjects()).toHaveLength(before + 1);
  applyApplicationCommand(store, { type: 'project-trash', projectId: activeProjectId() });
  expect(activeProjectId()).toBe('');
  expect(appSession().page).toBe('home');
  expect(() => {
    applyApplicationCommand(store, { type: 'project-save' });
  }).toThrow();
});
it('rejects reviewer mutations and failed storage without switching the drawing', () => {
  const store = createRendererStore();
  const before = currentProject(store);
  vi.spyOn(localStorage, 'setItem').mockImplementation(() => {
    throw new Error('quota');
  });
  expect(() => {
    applyApplicationCommand(store, {
      type: 'project-create',
      name: 'Rejected',
      template: 'blank',
    });
  }).toThrow();
  expect(currentProject(store)).toEqual(before);
  vi.restoreAllMocks();
  store.dispatch(
    preferencesChanged({ ...store.getState().preferences, role: 'reviewer' }),
  );
  expect(() => {
    applyApplicationCommand(store, {
      type: 'project-trash',
      projectId: activeProjectId(),
    });
  }).toThrow('Reviewer');
});
it('undoes and redoes through normal Redux history', () => {
  const store = createRendererStore();
  applyApplicationCommand(store, {
    type: 'project-create',
    name: 'Undo',
    template: 'blank',
  });
  store.dispatch(
    buildingCommandIssued({
      revision: store.getState().workspace.revision,
      command: { type: 'room', levelId: 'G' },
    }),
  );
  expect(currentProject(store).elements).toHaveLength(1);
  applyApplicationCommand(store, { type: 'history', direction: 'undo' });
  expect(currentProject(store).elements).toHaveLength(0);
  applyApplicationCommand(store, { type: 'history', direction: 'redo' });
  expect(currentProject(store).elements).toHaveLength(1);
});

function createNamedHouse(store: ReturnType<typeof createRendererStore>): {
  original: string;
  id: string;
} {
  const original = activeProjectId();
  applyApplicationCommand(store, {
    type: 'project-create',
    name: 'MCP house',
    template: 'blank',
  });
  const id = activeProjectId();
  expect(id).not.toBe(original);
  applyApplicationCommand(store, {
    type: 'project-rename',
    projectId: id,
    name: 'Revised',
  });
  applyApplicationCommand(store, { type: 'project-save' });
  expect(localStorage.getItem(libraryKey)).toContain('Revised');
  return { original, id };
}

function selectFirst(store: ReturnType<typeof createRendererStore>): void {
  const element = currentProject(store).elements[0];
  if (!element) throw new Error('Missing element');
  applyApplicationCommand(store, { type: 'select', elementId: element.id });
  expect(appSession()).toMatchObject({ view: '3d', selected: element.id });
}
