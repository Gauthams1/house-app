import {
  activeLevelChanged,
  editUndone,
  editRedone,
  preferencesChanged,
  themeChanged,
  gridChanged,
} from '@house/editor-state';
import type { EditorStore } from '@house/editor-state';
import type { AppCommand } from '@house/project-model';
import { changeAppSession } from '@house/editor-react';
import { visibleSettingsSections } from '@house/settings';
import { activeProjectId } from './projects/project-library';
import { projectHandlers } from './application-project-actions';
import type { CommandHandler } from './application-project-actions';
const handlers: { [T in AppCommand['type']]: CommandHandler<T> } = {
  ...projectHandlers,
  navigate: (store, command) => {
    navigate(command, store.getState().preferences.developerMode);
  },
  view: setView,
  select: (store, command) => {
    select(store, command.elementId);
  },
  preferences,
  history: (store, command) => {
    history(store, command.direction);
  },
};
export function applyApplicationCommand(store: EditorStore, command: AppCommand): void {
  if (command.type.startsWith('project-') && store.getState().workspace.readOnly)
    throw new Error('Reviewer cannot modify the project library.');
  if (!Object.hasOwn(handlers, command.type))
    throw new Error('Unsupported application command');
  // Each handler accepts exactly its own command type, which `command.type` selects.
  const handler = handlers[command.type] as (s: EditorStore, c: AppCommand) => void;
  handler(store, command);
}
function navigate(
  command: Extract<AppCommand, { type: 'navigate' }>,
  developerMode: boolean,
): void {
  if (command.page === 'design' && !activeProjectId())
    throw new Error('Open a project first.');
  if (command.tab && command.page !== 'settings')
    throw new Error('Settings tab requires the Settings page.');
  if (
    command.tab &&
    !visibleSettingsSections(developerMode).some((s) => s.id === command.tab)
  )
    throw new Error('Unknown Settings tab.');
  changeAppSession({ page: command.page, ...(command.tab ? { tab: command.tab } : {}) });
}
function setView(
  store: EditorStore,
  command: Extract<AppCommand, { type: 'view' }>,
): void {
  if (!activeProjectId()) throw new Error('Open a project first.');
  if (command.levelId) setLevel(store, command.levelId);
  changeAppSession({ page: 'design', view: command.view });
}
function setLevel(store: EditorStore, id: string): void {
  if (!store.getState().workspace.building?.levels.some((l) => l.id === id))
    throw new Error('Unknown floor.');
  store.dispatch(activeLevelChanged(id));
}
function select(store: EditorStore, id?: string): void {
  if (!activeProjectId()) throw new Error('Open a project first.');
  const element = store.getState().workspace.elements.find((e) => e.id === id);
  if (id && !element) throw new Error('Unknown element.');
  if (element?.levelId) setLevel(store, element.levelId);
  changeAppSession({ page: 'design', selected: id ?? '' });
}
function history(store: EditorStore, direction: 'undo' | 'redo'): void {
  const state = store.getState().workspace;
  if (!activeProjectId() || state.readOnly)
    throw new Error('Open an editable project first.');
  if (!(direction === 'undo' ? state.past : state.future).length)
    throw new Error('No history entry available.');
  store.dispatch(direction === 'undo' ? editUndone() : editRedone());
}

function preferences(
  store: EditorStore,
  command: Extract<AppCommand, { type: 'preferences' }>,
): void {
  if (store.getState().workspace.readOnly)
    throw new Error('Reviewer cannot update preferences through MCP.');
  store.dispatch(
    preferencesChanged({ ...store.getState().preferences, ...command.patch }),
  );
  if (command.theme) store.dispatch(themeChanged(command.theme));
  if (command.grid !== undefined) store.dispatch(gridChanged(command.grid));
}
