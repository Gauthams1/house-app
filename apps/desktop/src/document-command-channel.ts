import { applicationPending } from './application-channel';
import { assertCommandPermission } from './mcp-command-access';
import { randomUUID } from 'node:crypto';
import { buildingRequestSchema, commandReceiptSchema } from '@house/project-model';
import { workspaceSyncSchema } from '@house/project-model';
import type { SyncedWorkspace, WriteChanges } from '@house/project-model';
import { receiptChanges } from './mcp-receipt-diff';
import { staleRevision, toolError } from './mcp-errors';
import type { ToolErrorCode } from './mcp-errors';
let snapshot: SyncedWorkspace | undefined;
let send: ((text: string) => void) | undefined;
let writes = false;
let grantScope: 'project' | 'session' = 'project';
let accessEpoch = 0;
// `id` is the delivery id, never an element id; created/changed/deleted name elements.
export interface CommandResult extends Partial<WriteChanges> {
  error: string;
  errorCode?: ToolErrorCode;
  revision?: number;
  id?: string;
  deliveryId?: string;
}
interface Pending {
  id: string;
  changes: WriteChanges;
  resolve: (value: CommandResult) => void;
  timer: ReturnType<typeof setTimeout>;
}
let pending: Pending | undefined;
const revoked = new Set<string>();
export function syncWorkspace(value: unknown, deliver: (text: string) => void): void {
  if (typeof value !== 'string' || value.length > 10_000_000)
    throw new Error('Invalid workspace');
  const next = workspaceSyncSchema.parse(JSON.parse(value));
  if (snapshot && snapshot.projectId !== next.projectId) projectChanged(next.projectId);
  snapshot = next;
  send = deliver;
}
export function modelRevision(): number | undefined {
  return snapshot?.revision;
}
export function modelProjectId(): string | undefined {
  return snapshot?.projectId;
}
export function commandAccessEnabled(): boolean {
  return writes;
}
export function setCommandAccess(value: unknown): void {
  if (typeof value !== 'boolean') throw new Error('Invalid write access');
  if (!value) accessEpoch += 1;
  writes = value;
  if (!writes && pending) revokePending();
}
function revokePending(): void {
  if (!pending) return;
  const active = pending;
  pending = undefined;
  clearTimeout(active.timer);
  if (revoked.size >= 100) revoked.clear();
  revoked.add(active.id);
  active.resolve({
    id: active.id,
    deliveryId: active.id,
    error: 'Write access was revoked; read the model to confirm outcome.',
    errorCode: 'DELIVERY_UNCONFIRMED',
  });
}
export async function executeBuildingRequest(value: unknown): Promise<CommandResult> {
  const request = buildingRequestSchema.parse(value);
  const current = editableWorkspace();
  assertCurrentProject(request, current);
  const after = assertCommandPermission(request.command, current.file);
  const id = randomUUID();
  return new Promise((resolve): void => {
    pending = {
      id,
      changes: receiptChanges(current.file, after),
      resolve,
      timer: setTimeout((): void => {
        revoked.add(id);
        pending = undefined;
        resolve({
          error:
            'Renderer did not acknowledge the command. Read the model before retrying.',
          errorCode: 'DELIVERY_UNCONFIRMED',
          deliveryId: id,
        });
      }, 5000),
    };
    send?.(JSON.stringify({ ...request, projectId: current.projectId, id }));
  });
}
function editableWorkspace(): SyncedWorkspace {
  if (!writes)
    throw toolError({
      code: 'WRITE_DISABLED',
      message: 'Model writes are disabled.',
      hint: 'The user must enable model writes for this connection in Settings > Connections; retrying will not help.',
    });
  if (snapshot?.readOnly)
    throw toolError({
      code: 'WRITE_DISABLED',
      message: 'This project is read-only (reviewer mode).',
      hint: 'Ask the user to open an editable project; retrying will not help.',
    });
  if (!snapshot || !send)
    throw toolError({
      code: 'UNAVAILABLE',
      message: 'Open a project first.',
      hint: 'Ask the user to open a project in Home, or call house_open_project.',
    });
  if (commandPending() || applicationPending())
    throw toolError({
      code: 'WRITE_BUSY',
      message: 'A model command outcome is pending or unknown.',
      hint: 'Wait for its acknowledgement or restart Home before retrying; read the model first, it may already have applied.',
    });
  return snapshot;
}
function assertCurrentProject(
  request: { revision: number; projectId?: string | undefined },
  current: SyncedWorkspace,
): void {
  if (request.revision !== current.revision)
    throw staleRevision('document', request.revision, current.revision);
  if (request.projectId !== undefined && request.projectId !== current.projectId)
    throw toolError({
      code: 'PROJECT_CHANGED',
      message: 'Active project changed. Read the project again.',
      hint: 'Call house_get_building; its projectId and revision are the current ones.',
      data: { currentProjectId: current.projectId },
    });
}
export function acknowledgeCommand(value: unknown): void {
  if (typeof value !== 'string') throw new Error('Invalid receipt');
  const receipt = commandReceiptSchema.parse(JSON.parse(value));
  if (revoked.delete(receipt.id)) return;
  if (receipt.id !== pending?.id) throw new Error('Unknown command receipt');
  clearTimeout(pending.timer);
  pending.resolve(
    receipt.error
      ? { ...receipt, errorCode: 'COMMAND_REJECTED' }
      : { ...receipt, deliveryId: receipt.id, ...pending.changes },
  );
  pending = undefined;
}

export function activeWorkspace(): SyncedWorkspace | undefined {
  return snapshot ? structuredClone(snapshot) : undefined;
}

export function commandAccessEpoch(): number {
  return accessEpoch;
}

export function commandPending(): boolean {
  return !!pending || revoked.size > 0;
}

export function commandGrantScope(): 'project' | 'session' {
  return grantScope;
}
export function setCommandGrant(value: unknown): void {
  if (value !== 'project' && value !== 'session')
    throw new Error('Invalid model grant scope');
  setCommandAccess(false);
  grantScope = value;
  setCommandAccess(true);
}

function projectChanged(projectId?: string): void {
  if (grantScope === 'project' || projectId === 'no-active-project')
    setCommandAccess(false);
  else accessEpoch += 1;
}
