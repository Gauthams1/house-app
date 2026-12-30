import { libraryKey, oldLibraryKey } from './project-library-storage';
type StorageSource = () => Storage;

/** Tracks whether saved text is unreadable, and keeps a copy before it is overwritten. */
export class UnreadableRecovery {
  private blocked = false;
  private readonly storage: StorageSource;
  private readonly keys: string[];
  private readonly kept: string;

  /** Of the keys, the first one with a text is the one that Home reads. */
  constructor(
    storage: StorageSource,
    keys = ['house-project'],
    kept = 'house-unreadable-recovery',
  ) {
    this.storage = storage;
    this.keys = keys;
    this.kept = kept;
  }
  isBlocked(): boolean {
    return this.blocked;
  }
  block(): void {
    this.blocked = true;
  }
  text(): string | null {
    return this.blocked ? this.saved() : this.storage().getItem(this.kept);
  }
  preserve(): boolean {
    if (!this.blocked) return true;
    try {
      const text = this.saved();
      if (text) this.storage().setItem(this.kept, text);
      this.blocked = false;
      return true;
    } catch {
      return false;
    }
  }
  release(): void {
    this.blocked = false;
  }
  private saved(): string | null {
    const storage = this.storage();
    return this.keys.map((key) => storage.getItem(key)).find(Boolean) ?? null;
  }
}
export const libraryTracker = (): UnreadableRecovery =>
  new UnreadableRecovery(
    (): Storage => localStorage,
    [libraryKey, oldLibraryKey],
    'house-unreadable-library',
  );
export const unreadable = new UnreadableRecovery((): Storage => localStorage);
export const unreadableLibrary = libraryTracker();
export const recoveryBlocked = unreadable.isBlocked.bind(unreadable);
export const blockRecovery = unreadable.block.bind(unreadable);
/** Unreadable text that is still kept, whether or not saving goes on. */
export const unreadableRecovery = (): string | null =>
  unreadableLibrary.text() ?? unreadable.text();
/** Unreadable text that stops Home from saving. */
export const unreadableData = (): string | null =>
  [unreadableLibrary, unreadable].find((t) => t.isBlocked())?.text() ?? null;
/** Lets saving start again. False when there is no room for a copy of the text. */
export const preserveUnreadableRecovery = (): boolean =>
  unreadableLibrary.preserve() && unreadable.preserve();
export const resetRecoveryBlock = unreadable.release.bind(unreadable);
