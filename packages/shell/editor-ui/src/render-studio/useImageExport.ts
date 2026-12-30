import { useState } from 'react';
import { downloadFile } from '../projects/project-transfer';
export interface Notice {
  text: string;
  error?: boolean;
}
/** Saves the picture on screen as a PNG and says how it went. */
export function useImageExport(
  capture: () => Promise<Blob>,
  say: (notice: Notice) => void,
): { busy: boolean; run: (title: string) => void } {
  const [busy, setBusy] = useState(false);
  const save = async (title: string): Promise<void> => {
    const name = imageName(title);
    try {
      downloadFile(name, await capture(), 'image/png');
      say({ text: `${name} exported.` });
    } catch {
      say({ text: "The image couldn't be exported. Try again.", error: true });
    }
    setBusy(false);
  };
  return {
    busy,
    run: (title): void => {
      setBusy(true);
      say({ text: 'Exporting…' });
      void save(title);
    },
  };
}
/** A file name that every system takes. */
export function imageName(title: string): string {
  return `${title.replace(/[/\\:*?"<>|]/g, ' ').trim()}.png`;
}
