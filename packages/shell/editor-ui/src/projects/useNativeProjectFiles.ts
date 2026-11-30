import { useRef, useState } from 'react';
import { useStore } from 'react-redux';
import type { RootState } from '@house/editor-state';
import { openNativeProject, saveNativeProject } from './native-project-files';
export function useNativeProjectFiles(onOpened?: () => void): {
  busy: boolean;
  message: string;
  run: (action: 'open' | 'save') => Promise<void>;
} {
  const store = useStore<RootState>();
  const pending = useRef(false);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  function setPending(value: boolean): void {
    pending.current = value;
    setBusy(value);
  }
  async function run(action: 'open' | 'save'): Promise<void> {
    const bridge = window.houseDesktop;
    if (!bridge || pending.current) return;
    setPending(true);
    try {
      const result = await (action === 'open' ? openNativeProject : saveNativeProject)(
        store,
        bridge,
      );
      setMessage(result);
      if (result === 'Project opened') onOpened?.();
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'File operation failed');
    } finally {
      setPending(false);
    }
  }
  return { busy, message, run };
}
