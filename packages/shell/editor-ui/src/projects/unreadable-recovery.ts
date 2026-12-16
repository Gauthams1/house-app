type StorageSource = () => Storage;

/** Tracks whether stored recovery text is unreadable, and preserves it before overwrite. */
export class UnreadableRecovery {
  private blocked = false;
  private readonly storage: StorageSource;

  constructor(storage: StorageSource) {
    this.storage = storage;
  }
  isBlocked(): boolean {
    return this.blocked;
  }
  block(): void {
    this.blocked = true;
  }
  text(): string | null {
    const storage = this.storage();
    return this.blocked
      ? storage.getItem('house-project')
      : storage.getItem('house-unreadable-recovery');
  }
  preserve(): boolean {
    if (!this.blocked) return true;
    try {
      const storage = this.storage();
      const text = storage.getItem('house-project');
      if (text) storage.setItem('house-unreadable-recovery', text);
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
export const unreadable = new UnreadableRecovery((): Storage => localStorage);
export const recoveryBlocked = unreadable.isBlocked.bind(unreadable);
export const blockRecovery = unreadable.block.bind(unreadable);
export const unreadableRecovery = unreadable.text.bind(unreadable);
export const preserveUnreadableRecovery = unreadable.preserve.bind(unreadable);
export const resetRecoveryBlock = unreadable.release.bind(unreadable);
