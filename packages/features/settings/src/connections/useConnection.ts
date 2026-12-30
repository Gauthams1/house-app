import { useEffect, useState } from 'react';
import type { ConnectionStatus } from '@house/desktop-bridge';
const stopped: ConnectionStatus = {
  running: false,
  endpoint: '',
  token: '',
  requests: 0,
};
export interface Connection {
  status: ConnectionStatus;
  port: number;
  setPort: (port: number) => void;
  message: string;
  busy: boolean;
  /** Starts the server, or stops it. */
  toggle: () => Promise<void>;
  /** Asks for the state again. It does not change by itself. */
  refresh: () => Promise<void>;
}
/** The server that assistants on this Mac connect to. */
export function useConnection(): Connection {
  const [status, setStatus] = useState(stopped);
  const [port, setPort] = useState(5890);
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);
  useEffect((): void => {
    void window.houseDesktop
      ?.connectionStatus()
      .then(setStatus)
      .catch(() => undefined);
  }, []);
  async function toggle(): Promise<void> {
    if (busy) return;
    setBusy(true);
    try {
      setStatus(await toggled(status.running, port));
      setMessage('');
    } catch (error) {
      setMessage(connectionErrorMessage(error, port));
    } finally {
      setBusy(false);
    }
  }
  async function refresh(): Promise<void> {
    try {
      const value = await window.houseDesktop?.connectionStatus();
      if (value) setStatus(value);
      setMessage('');
    } catch {
      setMessage('Could not check the server. Try again.');
    }
  }
  return { status, port, setPort, message, busy, toggle, refresh };
}
async function toggled(running: boolean, port: number): Promise<ConnectionStatus> {
  const bridge = window.houseDesktop;
  if (!bridge) throw new Error('The server needs Home for macOS.');
  return running ? bridge.stopConnection() : bridge.startConnection(port);
}
/** Failures in the desktop app arrive wrapped in the words of its message channel. */
export function plainError(error: unknown, otherwise: string): string {
  if (!(error instanceof Error)) return otherwise;
  return error.message.replace(/^Error invoking remote method '[^']*': (Error: )?/, '');
}
export function connectionErrorMessage(error: unknown, port: number): string {
  const message = plainError(error, 'The server did not start.');
  return /EADDRINUSE|address already in use/i.test(message)
    ? `Port ${String(port)} is busy. Choose another port.`
    : message;
}
