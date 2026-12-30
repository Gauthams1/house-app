import { UnreadableRecovery, unreadable } from './unreadable-recovery';
import { parseProject } from '@house/editor-state';
import type { ProjectFile } from '@house/editor-state';
import { activeProjectId } from './project-library';

/** Crash-recovery copy and checkpoints, scoped per project, with the last storage error. */
export class RecoveryStorage {
  private error = '';
  private readonly storage: () => Storage;
  private readonly scope: () => string;
  private readonly unreadable: UnreadableRecovery;

  constructor(storage: () => Storage, scope: () => string, tracker: UnreadableRecovery) {
    this.storage = storage;
    this.scope = scope;
    this.unreadable = tracker;
  }
  lastError(): string {
    return this.error;
  }
  checkpoints(): string[] {
    try {
      const value: unknown = JSON.parse(
        this.storage().getItem(this.key('house-checkpoints')) ?? '[]',
      );
      return Array.isArray(value)
        ? value.filter((item: unknown): item is string => typeof item === 'string')
        : [];
    } catch {
      return [];
    }
  }
  write(file: ProjectFile, count: number): void {
    if (this.unreadable.isBlocked()) return;
    try {
      const text = JSON.stringify(file);
      const prior = this.storage().getItem(this.key('house-project'));
      if (text === prior) return;
      const history = prior
        ? [prior, ...this.checkpoints()].slice(0, count)
        : this.checkpoints();
      this.persist(text, history);
      this.error = '';
    } catch {
      this.error =
        'Storage on this device is full or unavailable. Save a copy of your project.';
    }
  }
  recovered(): ProjectFile | undefined {
    try {
      const text = this.storage().getItem('house-project');
      const file = text ? parseProject(text) : undefined;
      this.unreadable.release();
      return file;
    } catch {
      this.unreadable.block();
      this.error =
        'Saved data can’t be read. Home has kept the unreadable data. Open a project file or start a new project to save again.';
      return undefined;
    }
  }
  clear(): void {
    if (!this.unreadable.preserve()) return;
    const storage = this.storage();
    storage.removeItem('house-project');
    storage.removeItem('house-checkpoints');
    this.clearScoped(storage);
  }
  reportUnavailable(): void {
    this.error =
      'Storage on this device is unavailable. Save a copy of your project; settings may be lost too.';
  }
  clearError(): void {
    if (!this.unreadable.isBlocked()) this.error = '';
  }
  private key(base: string): string {
    const id = this.scope();
    return id ? `${base}:${id}` : base;
  }
  private clearScoped(storage: Storage): void {
    const keys = Array.from(
      { length: storage.length },
      (_, i): string => storage.key(i) ?? '',
    );
    for (const key of keys)
      if (key.startsWith('house-project:') || key.startsWith('house-checkpoints:'))
        storage.removeItem(key);
  }
  private persist(text: string, history: string[]): void {
    const storage = this.storage();
    storage.setItem(this.key('house-checkpoints'), JSON.stringify(history));
    storage.setItem(this.key('house-project'), text);
    storage.setItem('house-project', text);
  }
}
const recovery = new RecoveryStorage(
  (): Storage => localStorage,
  activeProjectId,
  unreadable,
);
export const storageError = recovery.lastError.bind(recovery);
export const checkpoints = recovery.checkpoints.bind(recovery);
export const writeRecovery = recovery.write.bind(recovery);
export const recoveredProject = recovery.recovered.bind(recovery);
export const clearRecovery = recovery.clear.bind(recovery);
export const reportStorageError = recovery.reportUnavailable.bind(recovery);
export const clearStorageError = recovery.clearError.bind(recovery);
