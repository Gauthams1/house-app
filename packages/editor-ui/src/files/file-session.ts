import type { ProjectFileInfo } from '@house/desktop-bridge';
export type FileAction = 'open' | 'import' | 'save' | 'saveAs' | 'export';
export interface FilePrompt {
  action: 'open' | 'import';
  projectId: string;
  text: string;
}
interface FileSession {
  busy: boolean;
  message: string;
  files: Readonly<Record<string, ProjectFileInfo | null>>;
  prompt: FilePrompt | null;
}
let state: FileSession = {
  busy: false,
  message: '',
  files: {},
  prompt: null,
};
const listeners = new Set<() => void>();
export function fileSession(): FileSession {
  return state;
}
export function subscribeFiles(listener: () => void): () => void {
  listeners.add(listener);
  return (): void => {
    listeners.delete(listener);
  };
}
export function changeFileSession(update: Partial<FileSession>): void {
  state = { ...state, ...update };
  for (const listener of listeners) listener();
}
export function rememberFileInfo(id: string, info: ProjectFileInfo | null): void {
  changeFileSession({ files: { ...state.files, [id]: info } });
}
