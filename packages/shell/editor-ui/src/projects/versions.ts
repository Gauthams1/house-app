/** An earlier state of a project, kept on this device. */
export interface Version {
  /** Milliseconds, or 0 for one from before versions had a time. */
  at: number;
  kind: 'opened' | 'saved' | 'autosaved' | 'replaced' | 'closed';
  text: string;
}
/** Autosave keeps a version at most this often, in milliseconds. */
const PAUSE = 5 * 60_000;
/** Adds a version in front. The same list comes back when there is no reason for one. */
export function withVersion(versions: Version[], next: Version, most: number): Version[] {
  const [newest, ...older] = versions;
  if (newest?.text === next.text)
    return next.kind === 'saved' ? [next, ...older] : versions;
  // A clock that was ahead must not keep Home from making versions.
  const isSoon = !!newest && Math.abs(next.at - newest.at) < PAUSE;
  if (next.kind === 'autosaved' && isSoon) return versions;
  return [next, ...versions].slice(0, most);
}
/** Reads what is stored. Older copies of Home stored only the texts. */
export function parseVersions(text: string | null): Version[] {
  try {
    const list: unknown = JSON.parse(text ?? '[]');
    return Array.isArray(list) ? list.flatMap(parseVersion) : [];
  } catch {
    return [];
  }
}
function parseVersion(value: unknown): Version[] {
  if (typeof value === 'string') return [{ at: 0, kind: 'autosaved', text: value }];
  const { at, kind, text } = (value ?? {}) as Partial<Version>;
  if (typeof at !== 'number' || typeof text !== 'string') return [];
  return [{ at, kind: kind && kind in words ? kind : 'autosaved', text }];
}
const words: Record<Version['kind'], string> = {
  opened: 'Opened',
  saved: 'Saved',
  autosaved: 'Autosaved',
  replaced: 'Replaced',
  closed: 'Closed',
};
/** Saved at 15:28, or Saved on 28 December at 15:28. */
export function versionName({ at, kind }: Version, now = Date.now()): string {
  if (!at) return 'Earlier version';
  const [time, today] = [new Date(at), new Date(now)];
  const clock = time.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' });
  const day = time.toLocaleDateString('en-GB', { day: 'numeric', month: 'long' });
  const on = time.toDateString() === today.toDateString() ? '' : `on ${day} `;
  return `${words[kind]} ${on}at ${clock}`;
}
