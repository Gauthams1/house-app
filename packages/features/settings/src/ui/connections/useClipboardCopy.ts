import { useState } from 'react';
export function useClipboardCopy(text: string): {
  message: string;
  manual: boolean;
  showManual: () => void;
  copy: () => Promise<void>;
} {
  const [message, setMessage] = useState('');
  const [manual, setManual] = useState(false);
  async function copy(): Promise<void> {
    try {
      await navigator.clipboard.writeText(text);
      setMessage('Copied. Paste manually; nothing was executed.');
    } catch {
      setManual(true);
      setMessage('Clipboard unavailable. Select and copy the text below.');
    }
  }
  return {
    message,
    manual,
    copy,
    showManual: (): void => {
      setManual(true);
    },
  };
}
