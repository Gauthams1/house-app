import { ipcRenderer } from 'electron';
import { parseProjectFileChoice, parseProjectFileInfo } from '@house/desktop-bridge';
import type { MenuAction, ProjectFileBridge } from '@house/desktop-bridge';
const actions = new Set<unknown>([
  ...['open', 'import', 'save', 'saveAs', 'export', 'undo', 'redo', 'close'],
]);
export const projectFiles: ProjectFileBridge = Object.freeze<ProjectFileBridge>({
  hasPending: async () => {
    const result: unknown = await ipcRenderer.invoke('house:file-pending');
    if (typeof result !== 'boolean') throw new Error('Invalid pending file response');
    return result;
  },
  cancelPending: async () => {
    await ipcRenderer.invoke('house:file-clear-pending');
  },
  onAction: (callback) => {
    const listener = (_event: unknown, action: unknown): void => {
      if (actions.has(action)) callback(action as MenuAction);
    };
    ipcRenderer.on('house:file-action', listener);
    return (): void => {
      ipcRenderer.removeListener('house:file-action', listener);
    };
  },
  answerClosing: async (answer) => {
    await ipcRenderer.invoke('house:window-closing', answer);
  },
  choose: async () => {
    const result: unknown = await ipcRenderer.invoke('house:file-choose');
    return result === null ? null : parseProjectFileChoice(result);
  },
  bind: async (request) =>
    parseProjectFileInfo(await ipcRenderer.invoke('house:file-bind', request)),
  info: async (id) => {
    const result: unknown = await ipcRenderer.invoke('house:file-info', id);
    return result === null ? null : parseProjectFileInfo(result);
  },
  newer: async (request) => {
    const result: unknown = await ipcRenderer.invoke('house:file-newer', request);
    if (result !== null && typeof result !== 'string')
      throw new Error('Invalid file text');
    return result;
  },
  save: async (request) => {
    const result: unknown = await ipcRenderer.invoke('house:file-save', request);
    return result === null ? null : parseProjectFileInfo(result);
  },
});
