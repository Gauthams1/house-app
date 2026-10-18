import { useState } from 'react';
import type { ConnectionStatus } from '@house/desktop-bridge';
import { useConnectionStatus } from './useConnectionStatus';
export function useConnection(): {
  status: ConnectionStatus;
  port: number;
  setPort: (port: number) => void;
  message: string;
  busy: boolean;
  toggle: () => Promise<void>;
  refresh: () => Promise<void>;
} {
  const [status, setStatus] = useConnectionStatus();
  const [port, setPort] = useState(5890);
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);
  async function toggle(): Promise<void> {
    if (busy) return;
    setBusy(true);
    try {
      const bridge = window.houseDesktop;
      if (!bridge) throw new Error('Requires Electron');
      setStatus(
        await (status.running ? bridge.stopConnection() : bridge.startConnection(port)),
      );
      setMessage('');
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'Connection failed');
    } finally {
      setBusy(false);
    }
  }
  async function refresh(): Promise<void> {
    try {
      const value = await window.houseDesktop?.connectionStatus();
      if (value) setStatus(value);
    } catch {
      setMessage('Could not refresh connection status');
    }
  }
  return { status, port, setPort, message, busy, toggle, refresh };
}
