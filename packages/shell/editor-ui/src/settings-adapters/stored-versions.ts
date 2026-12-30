interface StoredVersions {
  versions: number;
  /** Projects that have earlier versions. */
  projects: number;
}
/** Counts the earlier versions of all projects on this device. */
export function storedVersions(storage: Storage = localStorage): StoredVersions {
  const counts = Array.from({ length: storage.length }, (_, i) => storage.key(i) ?? '')
    .filter((key) => key.startsWith('house-checkpoints'))
    .map((key) => listLength(storage.getItem(key)))
    .filter(Boolean);
  return { versions: counts.reduce((a, b) => a + b, 0), projects: counts.length };
}
function listLength(text: string | null): number {
  try {
    const list: unknown = JSON.parse(text ?? '[]');
    return Array.isArray(list) ? list.length : 0;
  } catch {
    return 0;
  }
}
