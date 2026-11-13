import { randomUUID } from 'node:crypto';
import {
  appRequestSchema,
  appSnapshotSchema,
  appReceiptSchema,
} from '@house/project-model';
import type { AppSnapshot } from '@house/project-model';
import { commandPending } from './document-command-channel';
import { staleRevision, toolError } from './mcp-errors';
let snapshot: AppSnapshot | undefined;
let deliver: ((text: string) => void) | undefined;
let awaiting:
  | { id: string; resolve: (value: object) => void; timer: ReturnType<typeof setTimeout> }
  | undefined;
let uncertain = '';
export function applicationPending(): boolean {
  return !!awaiting || !!uncertain;
}
export function syncApplication(text: unknown, send: (text: string) => void): void {
  if (typeof text !== 'string' || text.length > 200_000)
    throw new Error('Invalid app state');
  snapshot = appSnapshotSchema.parse(JSON.parse(text));
  deliver = send;
}
export function applicationState(): AppSnapshot {
  if (!snapshot) throw new Error('Application has not synchronized. Restart Home.');
  return structuredClone(snapshot);
}
export async function executeApplicationRequest(value: unknown): Promise<object> {
  const request = appRequestSchema.parse(value);
  const now = applicationState().revision;
  if (request.revision !== now) throw staleRevision('app', request.revision, now);
  if (applicationPending() || commandPending())
    throw toolError({
      code: 'WRITE_BUSY',
      message: 'A command is pending or its outcome is unknown.',
      hint: 'Wait for its acknowledgement, then call house_get_app_state before retrying.',
    });
  if (!deliver)
    throw toolError({
      code: 'UNAVAILABLE',
      message: 'Application is unavailable.',
      hint: 'Ask the user to restart Home.',
    });
  const id = randomUUID();
  return new Promise((resolve): void => {
    awaiting = {
      id,
      resolve,
      timer: setTimeout((): void => {
        uncertain = id;
        awaiting = undefined;
        resolve({
          error:
            'App did not acknowledge. Read app state; wait for acknowledgement or restart before retrying.',
          errorCode: 'DELIVERY_UNCONFIRMED',
        });
      }, 5000),
    };
    deliver?.(JSON.stringify({ ...request, id }));
  });
}
export function acknowledgeApplication(text: unknown): void {
  if (typeof text !== 'string' || text.length > 5000)
    throw new Error('Invalid app receipt');
  const receipt = appReceiptSchema.parse(JSON.parse(text));
  if (receipt.id === uncertain) {
    uncertain = '';
    return;
  }
  if (receipt.id !== awaiting?.id) throw new Error('Unknown app receipt');
  clearTimeout(awaiting.timer);
  awaiting.resolve({
    ...receipt,
    revision: applicationState().revision,
    ...(receipt.error ? { errorCode: 'COMMAND_REJECTED' } : {}),
  });
  awaiting = undefined;
}
