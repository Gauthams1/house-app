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
import { applicationProjectAction } from './application-project-actions';
export function applyApplicationCommand(store: EditorStore, command: AppCommand): void {
  if (command.type.startsWith('project-') && store.getState().workspace.readOnly)
    throw new Error('Reviewer cannot modify the project library.');
  if (applicationProjectAction(store, command)) return;
  switch (command.type) {
    case 'navigate':
      navigate(command, store.getState().preferences.developerMode);
      return;
    case 'view':
      setView(store, command);
      return;
    case 'select':
      select(store, command.elementId);
      return;
    case 'preferences':
      preferences(store, command);
      return;
    case 'history':
      history(store, command.direction);
      return;
    default:
      throw new Error('Unsupported application command');
  }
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
