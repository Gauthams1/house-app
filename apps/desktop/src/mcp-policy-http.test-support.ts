import { createServer } from 'node:http';
import type { Server } from 'node:http';
import {
  createEditorStore,
  projectFileOpened,
  buildingCommandIssued,
} from '@house/editor-state';
import { defaultBuilding, commandDeliverySchema } from '@house/project-model';
import type { ProjectFile } from '@house/project-model';
import type { EditorStore } from '@house/editor-state';
import { syncWorkspace, acknowledgeCommand } from './document-command-channel';
import { handleMcp } from './mcp-http';
export const policyToken = 'policy-fixture';
export function policyStore(file?: ProjectFile): EditorStore {
  const store = createEditorStore();
  store.dispatch(
    projectFileOpened(
      file ?? {
        version: 1,
        name: 'Policy HTTP',
        building: defaultBuilding(),
        elements: [],
      },
    ),
  );
  sync(store);
  return store;
}
function document(store: EditorStore): ProjectFile {
  const { elements, building } = store.getState().workspace;
  return { version: 1, name: 'Policy HTTP', elements, building };
}
function sync(store: EditorStore): void {
  const s = store.getState().workspace;
  syncWorkspace(
    JSON.stringify({
      file: document(store),
      projectId: 'policy-http',
      revision: s.revision,
      readOnly: false,
    }),
    (text) => {
      const d = commandDeliverySchema.parse(JSON.parse(text));
      store.dispatch(buildingCommandIssued({ revision: d.revision, command: d.command }));
      sync(store);
      const current = store.getState().workspace;
      acknowledgeCommand(
        JSON.stringify({
          id: d.id,
          revision: current.revision,
          error: current.commandError,
        }),
      );
    },
  );
}
export async function servePolicy(
  store: EditorStore,
): Promise<{ server: Server; url: string }> {
  const server = createServer((request, response) => {
    void handleMcp(request, response, policyToken, document(store));
  });
  await new Promise<void>((resolve, reject) => {
    server.once('error', reject);
    server.listen(0, '127.0.0.1', resolve);
  });
  const address = server.address();
  if (!address || typeof address === 'string')
    throw new Error('Missing fixture endpoint');
  return { server, url: `http://127.0.0.1:${String(address.port)}/mcp` };
}
export async function closePolicy(server: Server): Promise<void> {
  server.closeAllConnections();
  await new Promise<void>((resolve) => {
    server.close(() => {
      resolve();
    });
  });
}
export async function policyRpc(
  url: string,
  method: string,
  params?: unknown,
): Promise<{
  result: {
    isError?: boolean;
    tools: { name: string }[];
    structuredContent: { data: { changeSetId: string } };
  };
}> {
  const response = await fetch(url, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${policyToken}`,
      Accept: 'application/json, text/event-stream',
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ jsonrpc: '2.0', id: 1, method, params }),
  });
  return response.json() as ReturnType<typeof policyRpc>;
}
