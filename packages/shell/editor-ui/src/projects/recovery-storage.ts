import { UnreadableRecovery, unreadable } from './unreadable-recovery';
import { Observable } from '@house/editor-react';
import { parseProject } from '@house/editor-state';
import type { ProjectFile } from '@house/editor-state';
import { activeProjectId } from './project-library';
import { parseVersions, withVersion } from './versions';
import type { Version } from './versions';
const FULL =
  'Storage on this device is full or unavailable. Save a copy of your project.';

/** Crash-recovery copy and earlier versions, scoped per project, with the last storage error. */
export class RecoveryStorage {
  private readonly error = new Observable('');
  readonly subscribe = this.error.subscribe;
  private stored: { text: string | null; versions: Version[] } = {
    text: null,
    versions: [],
  };
  private openedId = '';
  private readonly storage: () => Storage;
  private readonly scope: () => string;
  private readonly unreadable: UnreadableRecovery;

  constructor(storage: () => Storage, scope: () => string, tracker: UnreadableRecovery) {
    this.storage = storage;
    this.scope = scope;
    this.unreadable = tracker;
  }
  lastError(): string {
    return this.error.get();
  }
  /** The texts of the earlier versions, newest first. */
  checkpoints(): string[] {
    return this.versions().map((version) => version.text);
  }
  /** Menus read this while they are drawn, so storage that refuses means no versions. */
  versions(): Version[] {
    try {
      return this.storedVersions();
    } catch {
      return [];
    }
  }
  /** Keeps a project as it was opened, before anything changes in it. */
  opened(file: ProjectFile, count: number): void {
    const id = this.scope();
    if (id === this.openedId) return;
    this.openedId = id;
    if (id) this.write(file, count, 'opened');
  }
  write(file: ProjectFile, count: number, kind: Version['kind'] = 'autosaved'): void {
    if (this.unreadable.isBlocked()) return;
    try {
      const text = JSON.stringify(file);
      const known = this.storedVersions();
      const versions = withVersion(known, { at: Date.now(), kind, text }, count);
      this.persist(text, versions === known ? undefined : versions);
      this.error.set('');
    } catch {
      this.error.set(FULL);
    }
  }
  /** Keeps the state of a project that something is about to replace. */
  replaced(id: string, file: ProjectFile, count: number): void {
    const key = `house-checkpoints:${id}`;
    try {
      const known = parseVersions(this.storage().getItem(key));
      const text = JSON.stringify(file);
      const versions = withVersion(
        known,
        { at: Date.now(), kind: 'replaced', text },
        count,
      );
      this.storage().setItem(key, JSON.stringify(versions));
    } catch {
      this.error.set(FULL);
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
      this.error.set(
        'Saved data can’t be read. Home has kept the unreadable data. Open a project file or start a new project to save again.',
      );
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
    this.error.set(
      'Storage on this device is unavailable. Save a copy of your project; settings may be lost too.',
    );
  }
  clearError(): void {
    if (!this.unreadable.isBlocked()) this.error.set('');
  }
  private storedVersions(): Version[] {
    const text = this.storage().getItem(this.key('house-checkpoints'));
    if (this.stored.text !== text) this.stored = { text, versions: parseVersions(text) };
    return this.stored.versions;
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
  private persist(text: string, versions: Version[] | undefined): void {
    const storage = this.storage();
    if (text !== storage.getItem(this.key('house-project'))) {
      storage.setItem(this.key('house-project'), text);
      storage.setItem('house-project', text);
    }
    if (versions)
      storage.setItem(this.key('house-checkpoints'), JSON.stringify(versions));
  }
}
const recovery = new RecoveryStorage(
  (): Storage => localStorage,
  activeProjectId,
  unreadable,
);
export const storageError = recovery.lastError.bind(recovery);
export const subscribeStorage = recovery.subscribe;
export const checkpoints = recovery.checkpoints.bind(recovery);
export const earlierVersions = recovery.versions.bind(recovery);
export const keepOpened = recovery.opened.bind(recovery);
export const writeRecovery = recovery.write.bind(recovery);
export const keepReplaced = recovery.replaced.bind(recovery);
export const recoveredProject = recovery.recovered.bind(recovery);
export const clearRecovery = recovery.clear.bind(recovery);
export const reportStorageError = recovery.reportUnavailable.bind(recovery);
export const clearStorageError = recovery.clearError.bind(recovery);
