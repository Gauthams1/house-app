import { useEffect, useState } from 'react';
import type { ConnectionStatus } from '@house/desktop-bridge';
export function useConnectionStatus(): [
  ConnectionStatus,
  (status: ConnectionStatus) => void,
] {
  const [status, setStatus] = useState<ConnectionStatus>({
    running: false,
    endpoint: '',
    token: '',
    requests: 0,
  });
  useEffect((): void => {
    void window.houseDesktop
      ?.connectionStatus()
      .then(setStatus)
      .catch((): void => {
        return;
      });
  }, []);
  return [status, setStatus];
}
