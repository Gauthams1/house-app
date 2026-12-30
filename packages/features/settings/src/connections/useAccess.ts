import { useState } from 'react';
import type { ConnectionCheck } from '@house/desktop-bridge';
import { plainError, useConnection } from './useConnection';
import type { Connection } from './useConnection';
export type EditScope = 'project' | 'session';
/** The server, its test, and whether assistants may edit the model. */
export interface Access extends Connection {
  /** What the last test of this running server found. */
  tested: ConnectionCheck | undefined;
  test: Task;
  /** Where assistants may edit the model now, or nothing. */
  edits: EditScope | undefined;
  /** Gives permission to edit, or takes it back. */
  allow: (scope: EditScope | undefined) => Promise<void>;
  permission: Omit<Task, 'run'>;
}
interface Task {
  busy: boolean;
  error: string;
  run: () => Promise<void>;
}
export function useAccess(): Access {
  const connection = useConnection();
  const { status, refresh } = connection;
  const [found, setFound] = useState<{ token: string; check: ConnectionCheck }>();
  const test = useTask((reason) => plainError(reason, 'The test failed.'));
  const permission = useTask(
    () => 'Edit permission was not changed. Check the status, then try again.',
  );
  return {
    ...connection,
    // A server that was started again has a new token and is not tested yet.
    tested: found?.token === status.token && status.running ? found.check : undefined,
    test: {
      ...test,
      run: () =>
        test.start(async () => {
          setFound(undefined);
          const check = await window.houseDesktop?.checkConnection();
          if (check) setFound({ token: status.token, check });
          await refresh();
        }),
    },
    edits:
      status.running && status.writeEnabled
        ? (status.grantScope ?? 'project')
        : undefined,
    allow: (scope) =>
      permission.start(async () => {
        if (scope) await window.houseDesktop?.setCommandGrant(scope);
        else await window.houseDesktop?.setCommandAccess(false);
        await refresh();
      }),
    permission,
  };
}
/** One request to the desktop app at a time, with what went wrong with the last one. */
function useTask(explain: (reason: unknown) => string): {
  busy: boolean;
  error: string;
  start: (work: () => Promise<void>) => Promise<void>;
} {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  async function start(work: () => Promise<void>): Promise<void> {
    if (busy) return;
    setBusy(true);
    try {
      await work();
      setError('');
    } catch (reason) {
      setError(explain(reason));
    } finally {
      setBusy(false);
    }
  }
  return { busy, error, start };
}
export const stepTitles = [
  'Open project',
  'Start the server',
  'Set up your assistant',
  'Test the connection',
  'Allow model edits',
  'Try a request',
];
type Progress = Pick<Access, 'status' | 'tested' | 'edits'>;
/** Which of the steps are behind you. */
export function doneSteps(
  { status, tested, edits }: Progress,
  project: boolean,
): boolean[] {
  const seen = Boolean(status.clients?.length);
  return [project, status.running, seen, seen || Boolean(tested), Boolean(edits), false];
}
/** The step, counted from 1, that brings an assistant closer to the model. */
export function nextStep({ status, tested, edits }: Progress): number {
  if (!status.running) return 2;
  if (edits) return 6;
  if (status.clients?.length) return 5;
  return tested ? 4 : 3;
}
