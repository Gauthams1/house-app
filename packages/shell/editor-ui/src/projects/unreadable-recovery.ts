import { libraryKey, oldLibraryKey } from './project-library-storage';
type StorageSource = () => Storage;
const together = (texts: (string | null)[]): string | null =>
  texts.filter(Boolean).join('\n\n') || null;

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
    try {
      return this.blocked ? this.saved() : this.storage().getItem(this.kept);
    } catch {
      return null;
    }
  }
  preserve(): boolean {
    if (!this.blocked) return true;
    try {
      const text = this.saved();
      const before = this.storage().getItem(this.kept);
      if (text && !before?.includes(text))
        this.storage().setItem(this.kept, together([before, text]) ?? text);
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
const trackers = [unreadableLibrary, unreadable];
/** Unreadable text that is still kept, whether or not saving goes on. */
export const unreadableRecovery = (): string | null =>
  together(trackers.map((tracker) => tracker.text()));
/** Unreadable text that stops Home from saving. */
export const unreadableData = (): string | null =>
  together(trackers.filter((t) => t.isBlocked()).map((tracker) => tracker.text()));
/** Lets saving start again. False when there is no room for a copy of the text. */
export const preserveUnreadableRecovery = (): boolean =>
  unreadableLibrary.preserve() && unreadable.preserve();
export const resetRecoveryBlock = unreadable.release.bind(unreadable);
