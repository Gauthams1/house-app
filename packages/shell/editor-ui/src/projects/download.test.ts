import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import type { DownloadEnd } from '@house/desktop-bridge';
import { downloadFile } from './project-transfer';
const link = { href: '', download: '', click: vi.fn() };
let listeners: ((end: DownloadEnd) => void)[] = [];
/** The desktop app tells everyone who listens what became of the file at this address. */
function end(state: DownloadEnd['state'], url = 'blob:house'): void {
  for (const tell of [...listeners]) tell({ url, name: 'Chosen name.svg', state });
}
function onDownload(callback: (end: DownloadEnd) => void): () => void {
  listeners.push(callback);
  return (): void => {
    listeners = listeners.filter((one) => one !== callback);
  };
}
beforeEach((): void => {
  listeners = [];
  vi.stubGlobal('window', { houseDesktop: { onDownload } });
  vi.stubGlobal('document', { createElement: () => link });
  vi.spyOn(URL, 'createObjectURL').mockReturnValue('blob:house');
});
afterEach((): void => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});
it('waits until the file is on the disk and gives the name it got there', async (): Promise<void> => {
  const said = vi.fn();
  const saved = downloadFile('house-project.svg', '<svg/>', 'image/svg+xml').then(said);
  end('completed', 'blob:another');
  await Promise.resolve();
  expect(said).not.toHaveBeenCalled();
  end('completed');
  await saved;
  expect(said).toHaveBeenCalledWith('Chosen name.svg');
  expect(listeners).toEqual([]);
});
it('gives no name when someone chose no place for the file', async (): Promise<void> => {
  const saved = downloadFile('house-project.svg', '<svg/>', 'image/svg+xml');
  end('cancelled');
  expect(await saved).toBe('');
});
it('fails when the file did not reach the disk', async (): Promise<void> => {
  const saved = downloadFile('house-project.svg', '<svg/>', 'image/svg+xml');
  end('interrupted');
  await expect(saved).rejects.toThrow();
});
it('counts as saved in a browser, which shows its downloads itself', async (): Promise<void> => {
  vi.stubGlobal('window', {});
  expect(await downloadFile('house.csv', 'a', 'text/csv')).toBe('house.csv');
});
