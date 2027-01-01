import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { changeAppSession, followTyping } from '@house/editor-react';
import { editUndone, elementDeleted, preferencesChanged } from '@house/editor-state';
import type { EditorStore } from '@house/editor-state';
import { activeProjectId, setProjectTrashed } from '../projects/project-library';
import { currentProject } from '../projects/project-transfer';
import { MemoryStorage } from '../projects/storage-fixture';
import { createRendererStore } from '../rendererStore';
import { changeFileSession } from './file-session';
import { menuOffer, takeStep } from './menu-offer';
const always = ['new', 'open', 'import', 'settings'];
const all = [...always, 'save', 'saveAs', 'export'];
const typed = vi.fn<(command: string) => boolean>();
class Place {
  value = '';
  readonly text: boolean;
  constructor(text: boolean) {
    this.text = text;
  }
  matches(selector: string): boolean {
    return this.text && !selector.includes('staged');
  }
}
const page = { dialog: false, active: new Place(false), typed: [] as string[] };
let note: (event: { target: Place }) => void;
/** Goes to a field of its own and types there. */
function write(text: string): void {
  Object.assign(page, { active: new Place(true), typed: ['undo'] });
  note({ target: page.active });
  page.active.value = text;
}
beforeEach(() => {
  Object.assign(page, { dialog: false, active: new Place(false), typed: [] });
  vi.stubGlobal('localStorage', new MemoryStorage());
  vi.stubGlobal('window', {});
  vi.stubGlobal('Element', Place);
  vi.stubGlobal('document', {
    querySelector: () => (page.dialog ? {} : null),
    get activeElement() {
      return page.active;
    },
    addEventListener: (_type: string, listener: typeof note): void => {
      note = listener;
    },
    queryCommandEnabled: (command: string) => page.typed.includes(command),
    execCommand: typed,
  });
  followTyping();
  typed.mockClear();
  changeFileSession({ busy: false });
  changeAppSession({ page: 'design' });
});
afterEach(() => {
  vi.unstubAllGlobals();
});
function change(store: EditorStore): void {
  store.dispatch(elementDeleted('F01'));
}
it('offers the steps of the project only where its drawing is', () => {
  const store = createRendererStore();
  expect(menuOffer(store)).toEqual(all);
  change(store);
  expect(menuOffer(store)).toEqual([...all, 'undo']);
  store.dispatch(editUndone());
  expect(menuOffer(store)).toEqual([...all, 'redo']);
  changeAppSession({ page: 'home' });
  expect(menuOffer(store)).toEqual(all);
});
it('offers a reviewer nothing that changes a project, and without one nothing to save', () => {
  const store = createRendererStore();
  change(store);
  const { preferences } = store.getState();
  store.dispatch(preferencesChanged({ ...preferences, role: 'reviewer' }));
  expect(menuOffer(store)).toEqual(['open', 'import', 'settings', 'saveAs', 'export']);
  store.dispatch(preferencesChanged(preferences));
  setProjectTrashed(activeProjectId(), true, currentProject(store), true);
  expect(menuOffer(store)).toEqual(always);
});
it('offers only what someone typed while a dialog waits or a file is being written', () => {
  const store = createRendererStore();
  change(store);
  page.dialog = true;
  expect(menuOffer(store)).toEqual([]);
  write('Villa');
  expect(menuOffer(store)).toEqual(['undo']);
  Object.assign(page, { dialog: false, active: new Place(false) });
  changeFileSession({ busy: true });
  expect(menuOffer(store)).toEqual([]);
});
it('does not offer to take back what was typed behind a dialog', () => {
  const store = createRendererStore();
  write('Our studio');
  page.dialog = true;
  page.active = new Place(true);
  expect(menuOffer(store)).toEqual([]);
});
const steps = (store: EditorStore): number => store.getState().workspace.past.length;
it('takes back what someone typed, and leaves the project alone', () => {
  const store = createRendererStore();
  change(store);
  write('Villa');
  takeStep(store, 'undo');
  page.typed = [];
  takeStep(store, 'undo');
  expect(typed.mock.calls).toEqual([['undo']]);
  expect(steps(store)).toBe(1);
});
it('takes back the last step of the project where nobody types', () => {
  const store = createRendererStore();
  change(store);
  takeStep(store, 'undo');
  expect(steps(store)).toBe(0);
  takeStep(store, 'redo');
  expect(steps(store)).toBe(1);
  changeAppSession({ page: 'settings' });
  takeStep(store, 'undo');
  expect(steps(store)).toBe(1);
  expect(typed).not.toHaveBeenCalled();
});
