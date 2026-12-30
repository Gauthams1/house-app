import { randomUUID } from 'node:crypto';
import {
  appRequestSchema,
  appSnapshotSchema,
  appReceiptSchema,
} from '@house/project-model';
import type { AppSnapshot } from '@house/project-model';
import { commandPending } from './document-command-channel';
import { staleRevision, toolError } from './mcp-errors';
interface Awaiting {
  id: string;
  resolve: (value: object) => void;
  timer: ReturnType<typeof setTimeout>;
}
export interface ApplicationChannelDeps {
  commandPending: () => boolean;
  newId: () => string;
  timeoutMs: number;
}
const realDeps: ApplicationChannelDeps = {
  commandPending: (): boolean => commandPending(),
  newId: (): string => randomUUID(),
  timeoutMs: 5000,
};
export class ApplicationChannel {
  private snapshot: AppSnapshot | undefined;
  private deliver: ((text: string) => void) | undefined;
  private awaiting: Awaiting | undefined;
  private uncertain = '';
  constructor(private readonly deps: ApplicationChannelDeps) {}
  applicationPending(): boolean {
    return !!this.awaiting || !!this.uncertain;
  }
  syncApplication(text: unknown, send: (text: string) => void): AppSnapshot {
    if (typeof text !== 'string' || text.length > 200_000)
      throw new Error('Invalid app state');
    this.snapshot = appSnapshotSchema.parse(JSON.parse(text));
    this.deliver = send;
    return this.snapshot;
  }
  applicationState(): AppSnapshot {
    if (!this.snapshot)
      throw new Error('Application has not synchronized. Restart Home.');
    return structuredClone(this.snapshot);
  }
  async executeApplicationRequest(value: unknown): Promise<object> {
    const request = appRequestSchema.parse(value);
    const now = this.applicationState().revision;
    if (request.revision !== now) throw staleRevision('app', request.revision, now);
    if (this.applicationPending() || this.deps.commandPending())
      throw toolError({
        code: 'WRITE_BUSY',
        message: 'A command is pending or its outcome is unknown.',
        hint: 'Wait for its acknowledgement, then call house_get_app_state before retrying.',
      });
    if (!this.deliver)
      throw toolError({
        code: 'UNAVAILABLE',
        message: 'Application is unavailable.',
        hint: 'Ask the user to restart Home.',
      });
    const id = this.deps.newId();
    return new Promise((resolve): void => {
      this.awaiting = {
        id,
        resolve,
        timer: setTimeout((): void => {
          this.expire(id, resolve);
        }, this.deps.timeoutMs),
      };
      this.deliver?.(JSON.stringify({ ...request, id }));
    });
  }
  acknowledgeApplication(text: unknown): void {
    if (typeof text !== 'string' || text.length > 5000)
      throw new Error('Invalid app receipt');
    const receipt = appReceiptSchema.parse(JSON.parse(text));
    if (receipt.id === this.uncertain) {
      this.uncertain = '';
      return;
    }
    const active = this.awaiting;
    if (receipt.id !== active?.id) throw new Error('Unknown app receipt');
    clearTimeout(active.timer);
    active.resolve({
      ...receipt,
      revision: this.applicationState().revision,
      ...(receipt.error ? { errorCode: 'COMMAND_REJECTED' } : {}),
    });
    this.awaiting = undefined;
  }
  private expire(id: string, resolve: (value: object) => void): void {
    this.uncertain = id;
    this.awaiting = undefined;
    resolve({
      error:
        'App did not acknowledge. Read app state; wait for acknowledgement or restart before retrying.',
      errorCode: 'DELIVERY_UNCONFIRMED',
    });
  }
}
export function createApplicationChannel(
  deps: Partial<ApplicationChannelDeps> = {},
): ApplicationChannel {
  return new ApplicationChannel({ ...realDeps, ...deps });
}
const defaultChannel = createApplicationChannel();
export function applicationPending(): boolean {
  return defaultChannel.applicationPending();
}
export function syncApplication(
  text: unknown,
  send: (text: string) => void,
): AppSnapshot {
  return defaultChannel.syncApplication(text, send);
}
export function applicationState(): AppSnapshot {
  return defaultChannel.applicationState();
}
export function executeApplicationRequest(value: unknown): Promise<object> {
  return defaultChannel.executeApplicationRequest(value);
}
export function acknowledgeApplication(text: unknown): void {
  defaultChannel.acknowledgeApplication(text);
}
