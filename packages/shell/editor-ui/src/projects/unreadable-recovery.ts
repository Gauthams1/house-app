import { libraryKey } from './project-library-storage';
type StorageSource = () => Storage;

/** Tracks whether saved text is unreadable, and keeps a copy before it is overwritten. */
export class UnreadableRecovery {
  private blocked = false;
  private readonly storage: StorageSource;
  private readonly key: string;
  private readonly kept: string;

  constructor(
    storage: StorageSource,
    key = 'house-project',
    kept = 'house-unreadable-recovery',
  ) {
    this.storage = storage;
    this.key = key;
    this.kept = kept;
  }
  isBlocked(): boolean {
    return this.blocked;
  }
  block(): void {
    this.blocked = true;
  }
  text(): string | null {
    return this.storage().getItem(this.blocked ? this.key : this.kept);
  }
  preserve(): boolean {
    if (!this.blocked) return true;
    try {
      const storage = this.storage();
      const text = storage.getItem(this.key);
      if (text) storage.setItem(this.kept, text);
      this.blocked = false;
      return true;
    } catch {
      return false;
    }
  }
  release(): void {
    this.blocked = false;
  }
}
export const libraryTracker = (): UnreadableRecovery =>
  new UnreadableRecovery(
    (): Storage => localStorage,
    libraryKey,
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
