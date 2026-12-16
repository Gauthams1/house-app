import type { EditorStore, RootState } from '@house/editor-state';
import { parseProject } from '@house/editor-state';

type Hash = (text: string) => Promise<string>;
type Workspace = RootState['workspace'];

/** Memoises the serialised project and its digest so unchanged state is not re-hashed. */
export class FileSnapshots {
  private cached:
    | {
        name: string;
        elements: Workspace['elements'];
        building: Workspace['building'];
        text: string;
      }
    | undefined;
  private lastDigest: { text: string; digest: Promise<string> } | undefined;
  private readonly hash: Hash;

  constructor(hash: Hash) {
    this.hash = hash;
  }
  snapshot(state: RootState): string {
    const { elements, building } = state.workspace,
      name = state.preferences.projectName;
    const cached = this.cached;
    if (
      cached?.name === name &&
      cached.elements === elements &&
      cached.building === building
    )
      return cached.text;
    const text = JSON.stringify(
      parseProject(
        JSON.stringify({ version: 1, name, elements, ...(building ? { building } : {}) }),
      ),
    );
    this.cached = { name, elements, building, text };
    return text;
  }
  digest(text: string): Promise<string> {
    if (this.lastDigest?.text === text) return this.lastDigest.digest;
    const digest = this.hash(text);
    this.lastDigest = { text, digest };
    return digest;
  }
}
async function sha256(text: string): Promise<string> {
  const bytes = new TextEncoder().encode(text);
  const digest = await crypto.subtle.digest('SHA-256', bytes);
  return Array.from(new Uint8Array(digest), (byte) =>
    byte.toString(16).padStart(2, '0'),
  ).join('');
}
const snapshots = new FileSnapshots(sha256);
export function fileSnapshot(store: EditorStore): string {
  return snapshots.snapshot(store.getState());
}
export const snapshotState = snapshots.snapshot.bind(snapshots);
export const fileDigest = snapshots.digest.bind(snapshots);
