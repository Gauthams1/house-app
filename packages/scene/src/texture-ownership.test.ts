import { expect, it, vi } from 'vitest';
import { Texture, MeshStandardMaterial } from 'three';
import { retainTextures, releaseTextures } from './surfaces/texture-ownership';
it('retains decoded shared textures through cache eviction until the last displayed instance is disposed', (): void => {
  const texture = new Texture();
  const dispose = vi.spyOn(texture, 'dispose');
  const master = new MeshStandardMaterial({ map: texture });
  const instance = master.clone();
  retainTextures(master);
  retainTextures(instance);
  releaseTextures(master);
  expect(dispose).not.toHaveBeenCalled();
  releaseTextures(instance);
  expect(dispose).toHaveBeenCalledOnce();
});
