import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { activeLevelChanged, preferencesChanged } from '@house/editor-state';
import type { EditorStore } from '@house/editor-state';
import { appSession, changeAppSession } from '@house/editor-react';
import { createRendererStore } from '../rendererStore';
import { projectHandlers } from '../application-project-actions';
import { currentProject, loadProject, openSavedProject } from './project-transfer';
import { activeProjectId, libraryProjects } from './project-library';
import { exampleProjects } from './example-projects';
import { MemoryStorage } from './storage-fixture';
import {
  parseViews,
  resolveView,
  serializeViews,
  viewsKey,
} from './project-library-storage';
beforeEach((): void => {
  vi.stubGlobal('localStorage', new MemoryStorage());
  vi.stubGlobal('window', {});
  changeAppSession({ page: 'home', view: 'plan', selected: '' });
});
afterEach((): void => {
  vi.unstubAllGlobals();
});
function importHouse(store: EditorStore, name: string): string {
  const house = exampleProjects.find((p): boolean => p.name === name);
  if (!house) throw new Error(`Missing ${name}`);
  loadProject(store, JSON.stringify({ ...house, name: `${name} copy` }));
  return activeProjectId();
}
const floor = (store: EditorStore): string => store.getState().workspace.activeLevel;
function twoProjects(): { store: EditorStore; a: string; b: string } {
  const store = createRendererStore();
  const a = importHouse(store, '4-floor house with garage');
  store.dispatch(activeLevelChanged('L1'));
  changeAppSession({ view: '3d' });
  const b = importHouse(store, 'Two floor starter');
  return { store, a, b };
}
it('opens a project on its default floor and the plan view, not the previous project’s', (): void => {
  const { store } = twoProjects();
  expect(floor(store)).toBe('G');
  expect(appSession().view).toBe('plan');
});
it('restores each project’s own floor and view when switching back and forth', (): void => {
  const { store, a, b } = twoProjects();
  store.dispatch(activeLevelChanged('L1'));
  openSavedProject(store, a);
  expect([floor(store), appSession().view]).toEqual(['L1', '3d']);
  store.dispatch(activeLevelChanged('B1'));
  openSavedProject(store, b);
  expect([floor(store), appSession().view]).toEqual(['L1', 'plan']);
  openSavedProject(store, a);
  expect([floor(store), appSession().view]).toEqual(['B1', '3d']);
});
async function freshProcess(): Promise<{
  activeId: () => string;
  state: () => string[];
  open: (id: string) => void;
}> {
  vi.resetModules();
  const [renderer, session, transfer, library] = await Promise.all([
    import('../rendererStore'),
    import('@house/editor-react'),
    import('./project-transfer'),
    import('./project-library'),
  ]);
  const store = renderer.createRendererStore();
  return {
    activeId: library.activeProjectId,
    state: (): string[] => [
      store.getState().workspace.activeLevel,
      session.appSession().view,
    ],
    open: (id): void => {
      transfer.openSavedProject(store, id);
    },
  };
}
it('remembers both projects across a restart without leakage', async (): Promise<void> => {
  const { store, a, b } = twoProjects();
  store.dispatch(activeLevelChanged('L1'));
  openSavedProject(store, a);
  store.dispatch(activeLevelChanged('L2'));
  const restarted = await freshProcess();
  expect(restarted.activeId()).toBe(a);
  expect(restarted.state()).toEqual(['L2', '3d']);
  restarted.open(b);
  expect(restarted.state()).toEqual(['L1', 'plan']);
});
it('falls back to the default floor when the remembered floor is gone, leaving the document alone', (): void => {
  const { a } = twoProjects();
  const entries = parseViews(localStorage.getItem(viewsKey));
  localStorage.setItem(
    viewsKey,
    JSON.stringify({
      version: 1,
      views: { ...entries, [a]: { level: 'REMOVED', view: '3d', at: Date.now() } },
    }),
  );
  const restarted = createRendererStore();
  openSavedProject(restarted, a);
  const before = currentProject(restarted);
  expect(floor(restarted)).toBe('G');
  expect(before).toEqual(libraryProjects().find((p): boolean => p.id === a)?.file);
  expect(restarted.getState().workspace.past).toHaveLength(0);
  expect(restarted.getState().workspace.future).toHaveLength(0);
});
it('ignores corrupt or unknown memory and writes nothing until the view changes', (): void => {
  localStorage.setItem(viewsKey, '{broken');
  const store = createRendererStore();
  expect([floor(store), appSession().view]).toEqual(['G', 'plan']);
  localStorage.clear();
  const fresh = createRendererStore();
  expect(floor(fresh)).toBe('G');
  expect(localStorage.getItem(viewsKey)).toBeNull();
});
it('does not write view memory while local storage is disabled', (): void => {
  const store = createRendererStore();
  importHouse(store, '4-floor house with garage');
  store.dispatch(
    preferencesChanged({ ...store.getState().preferences, localRecovery: false }),
  );
  localStorage.removeItem(viewsKey);
  store.dispatch(activeLevelChanged('L1'));
  changeAppSession({ view: '3d' });
  expect(localStorage.getItem(viewsKey)).toBeNull();
});
it('keeps the floor when the open project is renamed', (): void => {
  const { store, a } = twoProjects();
  openSavedProject(store, a);
  projectHandlers['project-rename'](store, {
    type: 'project-rename',
    projectId: a,
    name: 'Renamed house',
  });
  expect([floor(store), appSession().view]).toEqual(['L1', '3d']);
  const entry = parseViews(localStorage.getItem(viewsKey))[a];
  expect(entry?.level).toBe('L1');
});
const good = { level: 'L1', view: '3d' as const, at: 5 };
it('reads only valid entries and rejects unknown versions or text', (): void => {
  const text = JSON.stringify({
    version: 1,
    views: {
      keep: good,
      'bad id!': good,
      noLevel: { view: 'plan', at: 1 },
      badView: { level: 'G', view: 'section', at: 1 },
      badTime: { level: 'G', view: 'plan', at: Number.NaN },
    },
  });
  expect(Object.keys(parseViews(text))).toEqual(['keep']);
  expect(parseViews(JSON.stringify({ version: 2, views: { keep: good } }))).toEqual({});
  expect(parseViews('not json')).toEqual({});
  expect(parseViews(null)).toEqual({});
});
it('keeps only the 100 most recently used projects', (): void => {
  const many = Object.fromEntries(
    Array.from({ length: 130 }, (_, i): [string, typeof good] => [
      `p${String(i)}`,
      { ...good, at: i },
    ]),
  );
  const kept = parseViews(serializeViews(many));
  expect(Object.keys(kept)).toHaveLength(100);
  expect(kept['p129']).toBeDefined();
  expect(kept['p29']).toBeUndefined();
});
it('uses a remembered floor only while it still exists', (): void => {
  const entry = { level: 'L1', view: '3d' as const, at: 1 };
  expect(resolveView(entry, ['G', 'L1'])).toEqual({ level: 'L1', view: '3d' });
  expect(resolveView(entry, ['G'])).toEqual({ view: '3d' });
  expect(resolveView(undefined, ['G'])).toEqual({ view: 'plan' });
});
