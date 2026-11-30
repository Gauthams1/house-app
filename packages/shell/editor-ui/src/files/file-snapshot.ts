import type { EditorStore, RootState } from '@house/editor-state';
import { parseProject } from '@house/editor-state';
let cached:
  | {
      name: string;
      elements: RootState['workspace']['elements'];
      building: RootState['workspace']['building'];
      text: string;
    }
  | undefined;
let lastDigest: { text: string; digest: Promise<string> } | undefined;
export function fileSnapshot(store: EditorStore): string {
  return snapshotState(store.getState());
}
export function snapshotState(state: RootState): string {
  const { elements, building } = state.workspace,
    name = state.preferences.projectName;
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
  cached = { name, elements, building, text };
  return text;
}
export function fileDigest(text: string): Promise<string> {
  if (lastDigest?.text === text) return lastDigest.digest;
  const digest = computeDigest(text);
  lastDigest = { text, digest };
  return digest;
}
async function computeDigest(text: string): Promise<string> {
  const bytes = new TextEncoder().encode(text);
  const digest = await crypto.subtle.digest('SHA-256', bytes);
  return Array.from(new Uint8Array(digest), (byte) =>
    byte.toString(16).padStart(2, '0'),
  ).join('');
}
