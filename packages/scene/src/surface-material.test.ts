import { afterEach, expect, it, vi } from 'vitest';
import { BoxGeometry, NoColorSpace, SRGBColorSpace } from 'three';
import { surfaceMaterial } from './surfaces/surface-material';
import {
  surfaceTexture,
  clearSurfaceTextures,
  surfaceTextureCount,
} from './surfaces/surface-textures';
import { releaseTextures } from './surfaces/texture-ownership';
import { metreBoxUV } from './surfaces/surface-uv';
afterEach(clearSurfaceTextures);
it('shares PBR maps while keeping albedo sRGB and data maps linear', () => {
  const a = surfaceMaterial('timber'),
    b = surfaceMaterial('MAT-007');
  expect(a.map).toBe(b.map);
  expect(a.map?.colorSpace).toBe(SRGBColorSpace);
  expect(a.normalMap?.colorSpace).toBe(NoColorSpace);
  expect(a.roughnessMap?.colorSpace).toBe(NoColorSpace);
  expect(surfaceTextureCount()).toBe(3);
  releaseTextures(a);
  releaseTextures(b);
});
it('cache eviction cannot dispose a map still owned by a displayed material', () => {
  const material = surfaceMaterial('stone');
  if (!material.map) throw new Error('Expected albedo map');
  const dispose = vi.spyOn(material.map, 'dispose');
  for (let i = 0; i < 50; i += 1) surfaceTexture(`test-${String(i)}`, true);
  expect(surfaceTextureCount()).toBe(42);
  expect(dispose).not.toHaveBeenCalled();
  releaseTextures(material);
  expect(dispose).toHaveBeenCalledOnce();
});
it('wall texture coordinates follow metres instead of stretching to the entire face', () => {
  const box = new BoxGeometry(8, 3, 0.2);
  metreBoxUV(box);
  const uv = box.getAttribute('uv');
  const values = Array.from({ length: uv.count }, (_, i) => uv.getX(i));
  expect(Math.max(...values) - Math.min(...values)).toBe(8);
  box.dispose();
});
