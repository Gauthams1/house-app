import { beforeEach, expect, it, vi } from 'vitest';
import { modelData } from './model-assets';
const mocks = vi.hoisted(() => ({ open: vi.fn() }));
vi.mock('node:fs/promises', (): object => mocks);
beforeEach((): void => {
  vi.resetAllMocks();
});
it('rejects arbitrary paths and unavailable catalog assets before filesystem access', async (): Promise<void> => {
  await expect(modelData('../../secret')).rejects.toThrow();
  await expect(modelData('GEO-001')).rejects.toThrow();
  expect(mocks.open).not.toHaveBeenCalled();
});
it('returns only a size-bounded bundled model for a known ID', async (): Promise<void> => {
  const close = vi.fn().mockResolvedValue(undefined);
  mocks.open.mockResolvedValue({
    stat: vi.fn().mockResolvedValue({ size: 12 }),
    read: vi.fn().mockResolvedValue({ bytesRead: 12 }),
    close,
  });
  expect(await modelData('FUR-001-ALT')).toBeInstanceOf(Uint8Array);
  expect(mocks.open).toHaveBeenCalledWith(
    expect.stringContaining(
      '/packages/shell/editor-ui/dist/library/FUR-001-ALT/model.glb',
    ),
    'r',
  );
  expect(close).toHaveBeenCalledOnce();
});
it('rejects oversized models and closes their handles', async (): Promise<void> => {
  const close = vi.fn().mockResolvedValue(undefined);
  mocks.open.mockResolvedValue({
    stat: vi.fn().mockResolvedValue({ size: 50_000_001 }),
    close,
  });
  await expect(modelData('FUR-001-ALT')).rejects.toThrow('Invalid model size');
  expect(close).toHaveBeenCalledOnce();
});
it('loads the validated custom car filename and still rejects path-shaped identifiers', async () => {
  mocks.open.mockResolvedValue({
    stat: vi.fn().mockResolvedValue({ size: 12 }),
    read: vi.fn().mockResolvedValue({ bytesRead: 12 }),
    close: vi.fn(),
  });
  await modelData('CAR-glc');
  expect(mocks.open).toHaveBeenCalledWith(
    expect.stringContaining('/CAR-glc/honda-zr-v-2023.glb'),
    'r',
  );
  await expect(modelData('CAR-glc/../../secret')).rejects.toThrow();
});
