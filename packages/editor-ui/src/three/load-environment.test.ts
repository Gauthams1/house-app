import { afterEach, expect, it, vi } from 'vitest';
import { Texture } from 'three';
import { loadEnvironment } from './load-environment';
const mocks = vi.hoisted(() => ({ load: vi.fn(), createDataTexture: vi.fn() }));
vi.mock('three/addons/loaders/HDRLoader.js', () => ({
  HDRLoader: class {
    load = mocks.load;
    createDataTexture = mocks.createDataTexture;
  },
}));
afterEach(() => {
  vi.unstubAllGlobals();
  vi.clearAllMocks();
});
it('decodes native approved HDR bytes without file fetch or renderer filesystem access', async () => {
  const environmentData = vi.fn().mockResolvedValue(new Uint8Array(12)),
    loaded = vi.fn(),
    failed = vi.fn(),
    texture = new Texture();
  vi.stubGlobal('window', { houseDesktop: { environmentData } });
  mocks.createDataTexture.mockReturnValue(texture);
  loadEnvironment(loaded, failed);
  await vi.waitFor(() => {
    expect(loaded).toHaveBeenCalledWith(texture);
  });
  expect(environmentData).toHaveBeenCalledWith('ENV-001');
  expect(mocks.load).not.toHaveBeenCalled();
  expect(failed).not.toHaveBeenCalled();
});
it('routes native failures to the lighting fallback', async () => {
  const failed = vi.fn();
  vi.stubGlobal('window', {
    houseDesktop: {
      environmentData: vi.fn().mockRejectedValue(new Error('Unavailable')),
    },
  });
  loadEnvironment(vi.fn(), failed);
  await vi.waitFor(() => {
    expect(failed).toHaveBeenCalledOnce();
  });
});
