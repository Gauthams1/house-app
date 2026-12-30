import { Observable } from '@house/editor-react';
import type { ProjectFileInfo } from '@house/desktop-bridge';
export type FileAction = 'open' | 'import' | 'save' | 'saveAs' | 'export';
/** What waits until someone has said whether the open project is saved first. */
export interface FilePrompt {
  action: 'open' | 'import' | 'close';
  projectId: string;
  text: string;
}
/** Why a project's file is behind: it can't be written, or someone else changed it. */
export interface FileProblem {
  projectId: string;
  kind: 'write' | 'changed';
}
interface FileSession {
  busy: boolean;
  message: string;
  /** The message says what went wrong, not what was done. */
  failed: boolean;
  files: Readonly<Record<string, ProjectFileInfo | null>>;
  prompt: FilePrompt | null;
  /** The open project differs from its file. */
  dirty: boolean;
  /** Stays until a save works. */
  problem: FileProblem | null;
}
const never = (): boolean => false;

/** Native file-flow state; every change publishes a fresh snapshot, as before. */
export class FileSessionStore {
  private readonly state = new Observable<FileSession>(
    {
      busy: false,
      message: '',
      failed: false,
      files: {},
      prompt: null,
      dirty: false,
      problem: null,
    },
    never,
  );
  readonly get = this.state.get;
  readonly subscribe = this.state.subscribe;
  change(update: Partial<FileSession>): void {
    this.state.update((current): FileSession => ({ ...current, ...update }));
  }
  /** A file holds one project: the one that was there before has no file any more. */
  remember(id: string, info: ProjectFileInfo | null): void {
    const files = { ...this.get().files };
    for (const [other, file] of Object.entries(files))
      if (info && file?.path === info.path) files[other] = null;
    this.change({ files: { ...files, [id]: info } });
  }
}
const session = new FileSessionStore();
export function fileSession(): FileSession {
  return session.get();
}
export function subscribeFiles(listener: () => void): () => void {
  return session.subscribe(listener);
}
export function changeFileSession(update: Partial<FileSession>): void {
  session.change(update);
}
export function rememberFileInfo(id: string, info: ProjectFileInfo | null): void {
  session.remember(id, info);
}
