import { applicationPending } from './application-channel';
import { assertCommandPermission } from './mcp-command-access';
import { assertCurrentProject, assertEditable } from './document-command-guards';
import { randomUUID } from 'node:crypto';
import { buildingRequestSchema, commandReceiptSchema } from '@house/project-model';
import { workspaceSyncSchema } from '@house/project-model';
import type { SyncedWorkspace, WriteChanges } from '@house/project-model';
import { receiptChanges } from './mcp-receipt-diff';
import type { ToolErrorCode } from './mcp-errors';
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
type GrantScope = 'project' | 'session';
export interface CommandChannelDeps {
  applicationPending: () => boolean;
  assertCommandPermission: typeof assertCommandPermission;
  newId: () => string;
  timeoutMs: number;
}
const realDeps: CommandChannelDeps = {
  applicationPending: (): boolean => applicationPending(),
  assertCommandPermission: (command, before) => assertCommandPermission(command, before),
  newId: (): string => randomUUID(),
  timeoutMs: 5000,
};
export class DocumentCommandChannel {
  private snapshot: SyncedWorkspace | undefined;
  private send: ((text: string) => void) | undefined;
  private writes = false;
  private scope: GrantScope = 'project';
  private epoch = 0;
  private inFlight: Pending | undefined;
  private readonly revoked = new Set<string>();
  constructor(private readonly deps: CommandChannelDeps) {}
  syncWorkspace(value: unknown, deliver: (text: string) => void): void {
    if (typeof value !== 'string' || value.length > 10_000_000)
      throw new Error('Invalid workspace');
    const next = workspaceSyncSchema.parse(JSON.parse(value));
    if (this.snapshot && this.snapshot.projectId !== next.projectId)
      this.projectChanged(next.projectId);
    this.snapshot = next;
    this.send = deliver;
  }
  modelRevision(): number | undefined {
    return this.snapshot?.revision;
  }
  modelProjectId(): string | undefined {
    return this.snapshot?.projectId;
  }
  activeWorkspace(): SyncedWorkspace | undefined {
    return this.snapshot ? structuredClone(this.snapshot) : undefined;
  }
  commandAccessEnabled(): boolean {
    return this.writes;
  }
  commandAccessEpoch(): number {
    return this.epoch;
  }
  commandGrantScope(): GrantScope {
    return this.scope;
  }
  commandPending(): boolean {
    return !!this.inFlight || this.revoked.size > 0;
  }
  setCommandAccess(value: unknown): void {
    if (typeof value !== 'boolean') throw new Error('Invalid write access');
    if (!value) this.epoch += 1;
    this.writes = value;
    if (!this.writes && this.inFlight) this.revokePending();
  }
  setCommandGrant(value: unknown): void {
    if (value !== 'project' && value !== 'session')
      throw new Error('Invalid model grant scope');
    this.setCommandAccess(false);
    this.scope = value;
    this.setCommandAccess(true);
  }
  async executeBuildingRequest(value: unknown): Promise<CommandResult> {
    const request = buildingRequestSchema.parse(value);
    const current = assertEditable({
      writes: this.writes,
      snapshot: this.snapshot,
      connected: !!this.send,
      busy: this.commandPending() || this.deps.applicationPending(),
    });
    assertCurrentProject(request, current);
    const after = this.deps.assertCommandPermission(request.command, current.file);
    const id = this.deps.newId();
    return new Promise((resolve): void => {
      this.inFlight = {
        id,
        changes: receiptChanges(current.file, after),
        resolve,
        timer: setTimeout((): void => {
          this.expire(id, resolve);
        }, this.deps.timeoutMs),
      };
      this.send?.(JSON.stringify({ ...request, projectId: current.projectId, id }));
    });
  }
  acknowledgeCommand(value: unknown): void {
    if (typeof value !== 'string') throw new Error('Invalid receipt');
    const receipt = commandReceiptSchema.parse(JSON.parse(value));
    if (this.revoked.delete(receipt.id)) return;
    const active = this.inFlight;
    if (receipt.id !== active?.id) throw new Error('Unknown command receipt');
    clearTimeout(active.timer);
    active.resolve(
      receipt.error
        ? { ...receipt, errorCode: 'COMMAND_REJECTED' }
        : { ...receipt, deliveryId: receipt.id, ...active.changes },
    );
    this.inFlight = undefined;
  }
  private expire(id: string, resolve: (value: CommandResult) => void): void {
    this.revoked.add(id);
    this.inFlight = undefined;
    resolve({
      error: 'Renderer did not acknowledge the command. Read the model before retrying.',
      errorCode: 'DELIVERY_UNCONFIRMED',
      deliveryId: id,
    });
  }
  private revokePending(): void {
    if (!this.inFlight) return;
    const active = this.inFlight;
    this.inFlight = undefined;
    clearTimeout(active.timer);
    if (this.revoked.size >= 100) this.revoked.clear();
    this.revoked.add(active.id);
    active.resolve({
      id: active.id,
      deliveryId: active.id,
      error: 'Write access was revoked; read the model to confirm outcome.',
      errorCode: 'DELIVERY_UNCONFIRMED',
    });
  }
  private projectChanged(projectId?: string): void {
    if (this.scope === 'project' || projectId === 'no-active-project')
      this.setCommandAccess(false);
    else this.epoch += 1;
  }
}
export function createDocumentCommandChannel(
  deps: Partial<CommandChannelDeps> = {},
): DocumentCommandChannel {
  return new DocumentCommandChannel({ ...realDeps, ...deps });
}
const defaultChannel = createDocumentCommandChannel();
export function syncWorkspace(value: unknown, deliver: (text: string) => void): void {
  defaultChannel.syncWorkspace(value, deliver);
}
export function modelRevision(): number | undefined {
  return defaultChannel.modelRevision();
}
export function modelProjectId(): string | undefined {
  return defaultChannel.modelProjectId();
}
export function commandAccessEnabled(): boolean {
  return defaultChannel.commandAccessEnabled();
}
export function setCommandAccess(value: unknown): void {
  defaultChannel.setCommandAccess(value);
}
export function executeBuildingRequest(value: unknown): Promise<CommandResult> {
  return defaultChannel.executeBuildingRequest(value);
}
export function acknowledgeCommand(value: unknown): void {
  defaultChannel.acknowledgeCommand(value);
}
export function activeWorkspace(): SyncedWorkspace | undefined {
  return defaultChannel.activeWorkspace();
}
export function commandAccessEpoch(): number {
  return defaultChannel.commandAccessEpoch();
}
export function commandPending(): boolean {
  return defaultChannel.commandPending();
}
export function commandGrantScope(): GrantScope {
  return defaultChannel.commandGrantScope();
}
export function setCommandGrant(value: unknown): void {
  defaultChannel.setCommandGrant(value);
}
