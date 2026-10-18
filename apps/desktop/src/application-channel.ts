import { randomUUID } from 'node:crypto';
import {
  appRequestSchema,
  appSnapshotSchema,
  appReceiptSchema,
} from '@house/project-model';
import type { AppSnapshot } from '@house/project-model';
import { commandPending } from './document-command-channel';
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
  if (!snapshot) throw new Error('Application has not synchronized. Restart House.');
  return structuredClone(snapshot);
}
export async function executeApplicationRequest(value: unknown): Promise<object> {
  const request = appRequestSchema.parse(value);
  if (request.revision !== applicationState().revision)
    throw new Error('Stale app revision; read app state again.');
  if (applicationPending() || commandPending())
    throw new Error('A command is pending or its outcome is unknown.');
  if (!deliver) throw new Error('Application is unavailable.');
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
  awaiting.resolve({ ...receipt, revision: applicationState().revision });
  awaiting = undefined;
}
