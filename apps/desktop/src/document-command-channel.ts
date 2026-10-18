import { applicationPending } from './application-channel';
import { assertCommandPermission } from './mcp-command-access';
import { randomUUID } from 'node:crypto';
import { buildingRequestSchema, commandReceiptSchema } from '@house/project-model';
import { workspaceSyncSchema } from '@house/project-model';
import type { SyncedWorkspace } from '@house/project-model';
let snapshot: SyncedWorkspace | undefined;
let send: ((text: string) => void) | undefined;
let writes = false;
let grantScope: 'project' | 'session' = 'project';
let accessEpoch = 0;
export interface CommandResult {
  error: string;
  revision?: number;
  id?: string;
}
interface Pending {
  id: string;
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
    error: 'Write access was revoked; read the model to confirm outcome.',
  });
}
export async function executeBuildingRequest(value: unknown): Promise<CommandResult> {
  const request = buildingRequestSchema.parse(value);
  const current = editableWorkspace();
  assertCurrentProject(request, current);
  assertCommandPermission(request.command, current.file);
  const id = randomUUID();
  return new Promise((resolve): void => {
    pending = {
      id,
      resolve,
      timer: setTimeout((): void => {
        revoked.add(id);
        pending = undefined;
        resolve({
          error:
            'Renderer did not acknowledge the command. Read the model before retrying.',
        });
      }, 5000),
    };
    send?.(JSON.stringify({ ...request, projectId: current.projectId, id }));
  });
}
function editableWorkspace(): SyncedWorkspace {
  if (!writes || snapshot?.readOnly)
    throw new Error('Model writes are disabled or this project is read-only.');
  if (!snapshot || !send) throw new Error('Open a project first.');
  if (commandPending() || applicationPending())
    throw new Error(
      'A model command outcome is pending or unknown. Wait for its acknowledgement or restart House before retrying.',
    );
  return snapshot;
}
function assertCurrentProject(
  request: { revision: number; projectId?: string | undefined },
  current: SyncedWorkspace,
): void {
  if (request.revision !== current.revision)
    throw new Error('Stale revision. Read the project again.');
  if (request.projectId !== undefined && request.projectId !== current.projectId)
    throw new Error('Active project changed. Read the project again.');
}
export function acknowledgeCommand(value: unknown): void {
  if (typeof value !== 'string') throw new Error('Invalid receipt');
  const receipt = commandReceiptSchema.parse(JSON.parse(value));
  if (revoked.delete(receipt.id)) return;
  if (receipt.id !== pending?.id) throw new Error('Unknown command receipt');
  clearTimeout(pending.timer);
  pending.resolve(receipt);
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
