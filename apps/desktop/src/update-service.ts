import { shell } from 'electron';
import { parseUpdateInfo } from '@house/desktop-bridge';
import type { UpdateInfo } from '@house/desktop-bridge';
function httpsURL(value: unknown): string {
  if (typeof value !== 'string' || value.length > 2048) throw new Error('Invalid URL');
  const url = new URL(value);
  if (url.protocol !== 'https:' || url.username || url.password)
    throw new Error('Use HTTPS without credentials');
  return url.href;
}
export async function checkUpdates(value: unknown): Promise<UpdateInfo> {
  const response = await fetch(httpsURL(value), {
    signal: AbortSignal.timeout(5000),
    redirect: 'error',
  });
  if (!response.ok) throw new Error('Release server request failed');
  const text = await response.text();
  if (text.length > 1_000_000) throw new Error('Release manifest too large');
  return parseUpdateInfo(JSON.parse(text) as unknown);
}
export async function openRelease(value: unknown): Promise<void> {
  await shell.openExternal(httpsURL(value));
}
