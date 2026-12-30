interface StoredVersions {
  versions: number;
  /** Projects that have earlier versions. */
  projects: number;
}
/** Counts the earlier versions of all projects on this device. */
export function storedVersions(storage?: Storage): StoredVersions {
  const counts = lists(storage).map(listLength).filter(Boolean);
  return { versions: counts.reduce((a, b) => a + b, 0), projects: counts.length };
}
/** The stored texts. There are none when the storage refuses. */
function lists(from?: Storage): (string | null)[] {
  try {
    const storage = from ?? localStorage;
    return Array.from({ length: storage.length }, (_, i) => storage.key(i) ?? '')
      .filter((key) => key.startsWith('house-checkpoints'))
      .map((key) => storage.getItem(key));
  } catch {
    return [];
  }
}
function listLength(text: string | null): number {
  try {
    const list: unknown = JSON.parse(text ?? '[]');
    return Array.isArray(list) ? list.length : 0;
  } catch {
    return 0;
  }
}
