import { beforeEach, expect, it, vi } from 'vitest';
import { environmentData } from './environment-assets';
const mocks = vi.hoisted(() => ({ open: vi.fn() }));
vi.mock('node:fs/promises', () => mocks);
beforeEach(() => {
  vi.resetAllMocks();
});
it.each(['../../secret', 'ENV-002', 'file:///secret', null])(
  'rejects unapproved HDR identifiers %s',
  async (id) => {
    await expect(environmentData(id)).rejects.toThrow('Unknown bundled environment');
    expect(mocks.open).not.toHaveBeenCalled();
  },
);
it('reads only the bounded bundled HDR and closes the file', async () => {
  const close = vi.fn();
  mocks.open.mockResolvedValue({
    stat: vi.fn().mockResolvedValue({ size: 12 }),
    read: vi.fn().mockResolvedValue({ bytesRead: 12 }),
    close,
  });
  expect(await environmentData('ENV-001')).toHaveLength(12);
  expect(mocks.open).toHaveBeenCalledWith(
    expect.stringContaining('/dist/environment/residential-sunset.hdr'),
    'r',
  );
  expect(close).toHaveBeenCalledOnce();
});
it('rejects an oversized HDR before allocation and closes the file', async () => {
  const close = vi.fn();
  mocks.open.mockResolvedValue({
    stat: vi.fn().mockResolvedValue({ size: 10_000_001 }),
    close,
  });
  await expect(environmentData('ENV-001')).rejects.toThrow('Invalid environment size');
  expect(close).toHaveBeenCalledOnce();
});
