import { useState } from 'react';
import { dismissNotice, notify } from '@house/editor-react';
import { downloadFile } from '../projects/project-transfer';
/** Saves the picture on screen as a PNG and says how it went. */
export function useImageExport(capture: () => Promise<Blob>): {
  busy: boolean;
  run: (title: string) => void;
} {
  const [busy, setBusy] = useState(false);
  const save = async (title: string): Promise<void> => {
    const name = imageName(title);
    try {
      const saved = await downloadFile(name, await capture(), 'image/png');
      if (saved) notify(`${saved} exported.`);
      else dismissNotice();
    } catch {
      notify("The image couldn't be exported. Try again.");
    }
    setBusy(false);
  };
  return {
    busy,
    run: (title): void => {
      setBusy(true);
      notify('Exporting…');
      void save(title);
    },
  };
}
/** A file name that every system takes. */
export function imageName(title: string): string {
  return `${title.replace(/[/\\:*?"<>|]/g, ' ').trim()}.png`;
}
