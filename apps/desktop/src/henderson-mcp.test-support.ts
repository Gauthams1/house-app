import { readFileSync } from 'node:fs';
import { createServer } from 'node:http';
import type { Server } from 'node:http';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { expect } from 'vitest';
import { batches } from '@house/authoring';
import {
  buildingCommandIssued,
  createEditorStore,
  projectFileOpened,
} from '@house/editor-state';
import type { EditorStore } from '@house/editor-state';
import {
  commandDeliverySchema,
  defaultBuilding,
  projectFileSchema,
} from '@house/project-model';
import type { BuildingCommand, ProjectFile } from '@house/project-model';
import {
  acknowledgeCommand,
  setCommandAccess,
  syncWorkspace,
} from './document-command-channel';
import { maxBatchCommands } from './mcp-batch-budget';
import { handleMcp } from './mcp-http';

const examples = new URL('../../../packages/content/example-projects/', import.meta.url);
const readJson = (path: string): unknown =>
  JSON.parse(readFileSync(path, 'utf8')) as unknown;
const manifestPath = fileURLToPath(new URL('recipes/henderson/recipe.json', examples));
interface Manifest {
  steps: { id: string; label: string; file: string }[];
}

/** Test-side recipe loader: the manifest plus each step file's ops. */
export function hendersonRecipe(): unknown {
  const manifest = readJson(manifestPath) as Manifest;
  const steps = manifest.steps.map(({ id, label, file }) => ({
    id,
    label,
    ops: readJson(join(dirname(manifestPath), file)),
  }));
  return { ...manifest, steps };
}
export const committedHenderson = (): ProjectFile =>
  readJson(
    fileURLToPath(new URL('projects/henderson.house.json', examples)),
  ) as ProjectFile;

export function document(store: EditorStore): ProjectFile {
  const { elements, building } = store.getState().workspace;
  const name = 'Henderson Residence';
  return { version: 1, name, elements, ...(building ? { building } : {}) };
}
export function sync(store: EditorStore): void {
  const state = store.getState().workspace;
  const file = document(store);
  syncWorkspace(
    JSON.stringify({ file, revision: state.revision, readOnly: state.readOnly }),
    (text): void => {
      const delivery = commandDeliverySchema.parse(JSON.parse(text));
      store.dispatch(
        buildingCommandIssued({ revision: delivery.revision, command: delivery.command }),
      );
      sync(store);
      const current = store.getState().workspace;
      acknowledgeCommand(
        JSON.stringify({
          id: delivery.id,
          revision: current.revision,
          error: current.commandError,
        }),
      );
    },
  );
}
export async function listen(
  store: EditorStore,
): Promise<{ server: Server; url: string }> {
  const server = createServer((request, response): void => {
    void handleMcp(request, response, 'fixture-token', document(store));
  });
  await new Promise<void>((resolve, reject): void => {
    server.once('error', reject);
    server.listen(0, '127.0.0.1', resolve);
  });
  const address = server.address();
  if (!address || typeof address === 'string') throw new Error('No fixture endpoint');
  return { server, url: `http://127.0.0.1:${String(address.port)}/mcp` };
}
export interface ToolResult {
  isError: boolean;
  content: { text: string }[];
}
export async function send(
  url: string,
  name: string,
  args: unknown,
): Promise<ToolResult> {
  const response = await fetch(url, {
    method: 'POST',
    headers: {
      Authorization: 'Bearer fixture-token',
      Accept: 'application/json, text/event-stream',
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      jsonrpc: '2.0',
      id: 1,
      method: 'tools/call',
      params: { name, arguments: args },
    }),
  });
  expect(response.status).toBe(200);
  return ((await response.json()) as { result: ToolResult }).result;
}
function blank(): ProjectFile {
  return projectFileSchema.parse({
    version: 1,
    name: 'Henderson Residence',
    elements: [],
    building: defaultBuilding(),
  });
}
async function sendBatch(
  url: string,
  store: EditorStore,
  group: BuildingCommand[],
): Promise<void> {
  const { revision } = store.getState().workspace;
  const result = await send(url, 'house_command', {
    revision,
    command: { type: 'batch', commands: group },
  });
  const receipt = JSON.parse(result.content[0]?.text ?? '{}') as { error?: string };
  expect(receipt.error ?? '').toBe('');
  expect(result.isError).toBe(false);
  expect(store.getState().workspace.revision).toBeGreaterThan(revision);
}
export function openBlank(): EditorStore {
  const store = createEditorStore();
  store.dispatch(projectFileOpened(blank()));
  sync(store);
  return store;
}
// Sends the commands as atomic `batch` requests of the size the budget allows
// for the document as it stands, reading the revision between batches.
export async function replay(
  url: string,
  store: EditorStore,
  commands: BuildingCommand[],
): Promise<number> {
  let rest = commands;
  let sent = 0;
  while (rest.length > 0) {
    const size = Math.min(100, maxBatchCommands(document(store)));
    const [group] = batches(rest, size);
    if (!group) break;
    await sendBatch(url, store, group);
    rest = rest.slice(group.length);
    sent += 1;
  }
  return sent;
}
export async function closeServer(server: Server): Promise<void> {
  setCommandAccess(false);
  server.closeAllConnections();
  await new Promise<void>((resolve): void => {
    server.close((): void => {
      resolve();
    });
  });
}
