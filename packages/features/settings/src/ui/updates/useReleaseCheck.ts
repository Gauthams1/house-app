import { useState } from 'react';
import type { UpdateInfo } from '@house/desktop-bridge';
import { usePreferences } from '@house/editor-react';
export function useReleaseCheck(): {
  info: UpdateInfo | undefined;
  message: string;
  check: () => Promise<void>;
  setMessage: (message: string) => void;
} {
  const p = usePreferences();
  const [info, setInfo] = useState<UpdateInfo | undefined>();
  const [message, setMessage] = useState('');
  async function check(): Promise<void> {
    setInfo(undefined);
    try {
      const bridge = window.houseDesktop;
      if (!bridge || !p.updateFeed)
        throw new Error('Set a release manifest URL and run Electron');
      const result = await bridge.checkUpdates(p.updateFeed);
      setInfo(result);
      setMessage(
        result.version === '0.0.0'
          ? 'You have this version'
          : `Release ${result.version} is available`,
      );
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'Update check failed');
    }
  }
  return { info, message, check, setMessage };
}
