import { expect, it, vi } from 'vitest';
const external = vi.hoisted(() => vi.fn());
vi.mock('electron', () => ({ shell: { openExternal: external } }));
import { openDocumentation } from './documentation';
it('opens only a known official client guide, rejecting arbitrary URLs and inherited keys', async () => {
  await openDocumentation('codex-mcp');
  expect(external).toHaveBeenCalledWith('https://developers.openai.com/codex/mcp');
  await expect(openDocumentation('https://hostile.example')).rejects.toThrow('Unknown');
  await expect(openDocumentation('toString')).rejects.toThrow('Unknown');
  expect(external).toHaveBeenCalledTimes(1);
});
