import { createServer } from 'node:http';
import type { Server } from 'node:http';
import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { expect, it } from 'vitest';
import { createEditorStore, buildingCommandIssued } from '@house/editor-state';
import type { EditorStore } from '@house/editor-state';
import { commandDeliverySchema, parseProject } from '@house/project-model';
import type { ProjectFile, BuildingCommand } from '@house/project-model';
import {
  syncWorkspace,
  setCommandAccess,
  acknowledgeCommand,
} from './document-command-channel';
import { handleMcp } from './mcp-http';
import { saveProjectFile, readProjectFile } from './project-storage';
function document(store: EditorStore): ProjectFile {
  const { elements, building } = store.getState().workspace;
  return {
    version: 1,
    name: 'Four-level MCP fixture',
    elements,
    ...(building ? { building } : {}),
  };
}
function sync(store: EditorStore): void {
  const state = store.getState().workspace;
  syncWorkspace(
    JSON.stringify({
      file: document(store),
      revision: state.revision,
      readOnly: state.readOnly,
    }),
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
async function start(store: EditorStore): Promise<{ server: Server; url: string }> {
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
async function post(
  url: string,
  store: EditorStore,
  command: BuildingCommand,
): Promise<unknown> {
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
      params: {
        name: 'house_command',
        arguments: { revision: store.getState().workspace.revision, command },
      },
    }),
  });
  expect(response.status).toBe(200);
  return response.json() as Promise<unknown>;
}
async function roundtrip(store: EditorStore): Promise<void> {
  const directory = await mkdtemp(join(tmpdir(), 'house-building-mcp-'));
  try {
    const path = join(directory, 'house.json');
    await saveProjectFile(path, JSON.stringify(document(store)));
    expect(parseProject(await readProjectFile(path))).toEqual(document(store));
  } finally {
    await rm(directory, { recursive: true, force: true });
  }
}
async function close(server: Server): Promise<void> {
  setCommandAccess(false);
  server.closeAllConnections();
  await new Promise<void>((resolve): void => {
    server.close((): void => {
      resolve();
    });
  });
}
it('creates a four-level house over authenticated HTTP commands and atomically round trips the entire file', async (): Promise<void> => {
  const store = createEditorStore();
  sync(store);
  const { server, url } = await start(store);
  try {
    expect(
      await post(url, store, { type: 'new', upper: 2, basements: 1 }),
    ).toHaveProperty('result.isError', true);
    setCommandAccess(true);
    for (const command of commands)
      expect(await post(url, store, command)).toHaveProperty('result.isError', false);
    await verifyAttachmentSafety(url, store);
    await verifyRoundTrip(store);
  } finally {
    await close(server);
  }
});
const commands: BuildingCommand[] = [
  { type: 'new', upper: 2, basements: 1 },
  { type: 'room', levelId: 'G' },
  { type: 'doorway', roomId: 'R1' },
  { type: 'window', roomId: 'R1', wall: 'north' },
  { type: 'asset', assetId: 'FUR-001-ALT', roomId: 'R1', levelId: 'G' },
  { type: 'attach', id: 'F1', hostId: 'R1', frame: 'origin' },
  { type: 'room', levelId: 'L1' },
  { type: 'room', levelId: 'B1' },
  { type: 'circulation', kind: 'stair', from: 'G', to: 'L1' },
  { type: 'circulation', kind: 'ramp', from: 'G', to: 'B1' },
  { type: 'topology-migrate' },
];

async function verifyRoundTrip(store: EditorStore): Promise<void> {
  expect(document(store).building?.levels).toHaveLength(4);
  expect(document(store).elements.some((e): boolean => e.assetId === 'FUR-001-ALT')).toBe(
    true,
  );
  expect(
    document(store).elements.filter((e) => e.architecture?.type === 'wall'),
  ).toHaveLength(12);
  expect(
    document(store).elements.find((e) => e.kind === 'door')?.opening?.hostWallId,
  ).toBeTruthy();
  await roundtrip(store);
}

async function verifyAttachmentSafety(url: string, store: EditorStore): Promise<void> {
  const before = document(store);
  expect(before.elements.find((e) => e.id === 'F1')?.attachment?.hostId).toBe('R1');
  const revision = store.getState().workspace.revision;
  expect(await post(url, store, { type: 'delete-element', id: 'R1' })).toHaveProperty(
    'result.isError',
    true,
  );
  expect(store.getState().workspace.revision).toBe(revision);
  expect(document(store)).toEqual(before);
}
