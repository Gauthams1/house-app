let blocked = false;
export function recoveryBlocked(): boolean {
  return blocked;
}
export function blockRecovery(): void {
  blocked = true;
}
export function unreadableRecovery(): string | null {
  return blocked
    ? localStorage.getItem('house-project')
    : localStorage.getItem('house-unreadable-recovery');
}
export function preserveUnreadableRecovery(): boolean {
  if (!blocked) return true;
  try {
    const text = localStorage.getItem('house-project');
    if (text) localStorage.setItem('house-unreadable-recovery', text);
    blocked = false;
    return true;
  } catch {
    return false;
  }
}
export function resetRecoveryBlock(): void {
  blocked = false;
}
