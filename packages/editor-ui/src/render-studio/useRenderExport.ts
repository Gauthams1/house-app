import { useRef, useState } from 'react';
export function useRenderExport(capture: () => Promise<Blob>): {
  busy: boolean;
  message: string;
  run: () => void;
} {
  const lock = useRef(false);
  const [busy, setBusy] = useState(false),
    [message, setMessage] = useState('');
  const run = (): void => {
    if (lock.current) return;
    lock.current = true;
    setBusy(true);
    setMessage('Exporting PNG…');
    void capture()
      .then(downloadPNG)
      .then(setMessage)
      .catch((): void => {
        setMessage(
          'PNG export failed. Your settings are preserved; try Export PNG again.',
        );
      })
      .finally((): void => {
        lock.current = false;
        setBusy(false);
      });
  };
  return { busy, message, run };
}
async function downloadPNG(blob: Blob): Promise<string> {
  const bitmap = await createImageBitmap(blob);
  const size = `${String(bitmap.width)} × ${String(bitmap.height)}`;
  bitmap.close();
  const url = URL.createObjectURL(blob),
    link = document.createElement('a');
  link.href = url;
  link.download = 'house-render.png';
  link.click();
  setTimeout((): void => {
    URL.revokeObjectURL(url);
  }, 1000);
  return `PNG download requested · ${size} px`;
}
