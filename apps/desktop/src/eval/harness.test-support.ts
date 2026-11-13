import { allowAllMcpPolicy, defaultMcpPolicy } from '@house/desktop-bridge';
import { editUndone } from '@house/editor-state';
import type { EditorStore } from '@house/editor-state';
import { appSnapshotSchema } from '@house/project-model';
import type { ProjectFile } from '@house/project-model';
import { syncApplication } from '../application-channel';
import { setCommandAccess } from '../document-command-channel';
import { installMcpPolicy } from '../mcp-policy-state';
import {
  closePolicy,
  policyStore,
  policyToken,
  servePolicy,
} from '../mcp-policy-http.test-support';

/** What an MCP client sees for one tools/call; `bytes` is the whole JSON-RPC body. */
export interface ToolReply {
  isError: boolean;
  errorCode: string | undefined;
  text: string;
  structured: Record<string, unknown>;
  bytes: number;
}
export interface RpcReply {
  bytes: number;
  result: Record<string, unknown> | undefined;
  error: { code: number; message: string } | undefined;
}
export interface ListedTool {
  name: string;
  description?: string;
  inputSchema: Record<string, unknown>;
  annotations: { readOnlyHint?: boolean; destructiveHint?: boolean };
}
export interface HarnessOptions {
  /** Project to open; default is an empty project with no building. */
  file?: ProjectFile;
  /** Sync an application snapshot at this revision (for application tools). */
  appRevision?: number;
  /** Install the allow-all policy (default true): every tool is listed and permitted. */
  allowAll?: boolean;
}
export interface CallRecord {
  tool: string;
  args: unknown;
  reply: ToolReply;
}
/** The document as the renderer holds it, plus how many Undo entries it has. */
export interface Snapshot {
  revision: number;
  undoEntries: number;
  elements: unknown[];
  building: unknown;
}
export interface Harness {
  readonly store: EditorStore;
  readonly url: string;
  /** Every tools/call made through `call`, in order. */
  readonly log: CallRecord[];
  snapshot(): Snapshot;
  /** One Undo, exactly as the Undo button dispatches it. */
  undo(): void;
  rpc(method: string, params?: unknown): Promise<RpcReply>;
  call(name: string, args?: unknown): Promise<ToolReply>;
  tools(): Promise<ListedTool[]>;
  close(): Promise<void>;
}
const emptyProject: ProjectFile = { version: 1, name: 'Eval project', elements: [] };
let nextRpcId = 1;
async function post(url: string, method: string, params: unknown): Promise<RpcReply> {
  const response = await fetch(url, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${policyToken}`,
      Accept: 'application/json, text/event-stream',
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ jsonrpc: '2.0', id: nextRpcId++, method, params }),
  });
  const text = await response.text();
  const body = JSON.parse(text) as Pick<RpcReply, 'result' | 'error'>;
  return { bytes: Buffer.byteLength(text), result: body.result, error: body.error };
}
interface ToolResult {
  isError?: boolean;
  structuredContent?: Record<string, unknown>;
  content?: { text: string }[];
}
function errorCodeOf(structured: Record<string, unknown>): string | undefined {
  const code = structured['errorCode'];
  return typeof code === 'string' ? code : undefined;
}
function toToolReply(reply: RpcReply): ToolReply {
  const result = (reply.result ?? {}) as ToolResult;
  const structured = result.structuredContent ?? {};
  return {
    isError: result.isError === true || reply.error !== undefined,
    errorCode: errorCodeOf(structured),
    text: result.content?.[0]?.text ?? reply.error?.message ?? '',
    structured,
    bytes: reply.bytes,
  };
}
function syncApp(revision: number): void {
  const state = appSnapshotSchema.parse({
    revision,
    page: 'design',
    tab: 'general',
    view: 'plan',
    selected: '',
    activeProjectId: 'policy-http',
    activeLevel: 'G',
    readOnly: false,
    persistent: true,
    preferences: {},
    theme: 'light',
    grid: true,
    projects: [],
  });
  syncApplication(JSON.stringify(state), (): void => {
    throw new Error('A rejected write must not reach the renderer.');
  });
}
function snapshotOf(store: EditorStore): Snapshot {
  const { revision, past, elements, building } = store.getState().workspace;
  return {
    revision,
    undoEntries: past.length,
    elements: structuredClone(elements),
    building: structuredClone(building),
  };
}
/** Real store + document-command channel + authenticated loopback MCP server. */
export async function startHarness(options: HarnessOptions = {}): Promise<Harness> {
  installMcpPolicy(options.allowAll === false ? defaultMcpPolicy() : allowAllMcpPolicy());
  const store = policyStore(options.file ?? emptyProject);
  const { server, url } = await servePolicy(store);
  if (options.appRevision !== undefined) syncApp(options.appRevision);
  setCommandAccess(true);
  const log: CallRecord[] = [];
  return {
    store,
    url,
    log,
    snapshot: () => snapshotOf(store),
    undo: (): void => {
      store.dispatch(editUndone());
    },
    rpc: (method, params) => post(url, method, params),
    call: async (name, args = {}): Promise<ToolReply> => {
      const reply = toToolReply(await post(url, 'tools/call', { name, arguments: args }));
      log.push({ tool: name, args, reply });
      return reply;
    },
    tools: async () =>
      (await post(url, 'tools/list', undefined)).result?.['tools'] as ListedTool[],
    close: async (): Promise<void> => {
      setCommandAccess(false);
      installMcpPolicy(defaultMcpPolicy());
      await closePolicy(server);
    },
  };
}
