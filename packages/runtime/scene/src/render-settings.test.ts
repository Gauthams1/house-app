import { applyModelFiltering } from './surfaces/surface-appearance';
import { expect, it, vi, afterEach } from 'vitest';
import {
  DataTexture,
  MeshStandardMaterial,
  Scene,
  Group,
  PerspectiveCamera,
  DirectionalLight,
  Mesh,
  BoxGeometry,
} from 'three';
import { defaultRenderSettings } from '@house/project-model';
import { applyRenderSettings, currentRenderSettings } from './render-settings';
import { contactEnabled } from './render-quality';
import { surfaceMaterial } from './surfaces/surface-material';
import type { SceneContext } from './scene-types';
import { disposeObject } from './dispose';
import { clearSurfaceTextures } from './surfaces/surface-textures';
afterEach(() => {
  vi.unstubAllGlobals();
  clearSurfaceTextures();
});
function context(): SceneContext {
  vi.stubGlobal('window', { devicePixelRatio: 2 });
  const scene = new Scene(),
    sun = new DirectionalLight();
  sun.name = 'residential-sun';
  sun.target.position.set(14, 0, 18);
  scene.add(sun);
  return {
    scene,
    model: new Group(),
    camera: new PerspectiveCamera(),
    renderer: {
      setPixelRatio: vi.fn(),
      domElement: { dataset: {} },
      capabilities: { getMaxAnisotropy: (): number => 4 },
    },
  } as unknown as SceneContext;
}
it('changes presentation without replacing geometry and scales PBR maps together', () => {
  const ctx = context(),
    mesh = new Mesh(new BoxGeometry(), surfaceMaterial('timber'));
  ctx.model.add(mesh);
  const geometry = mesh.geometry;
  applyRenderSettings(ctx, {
    ...defaultRenderSettings,
    exposure: 1,
    fov: 60,
    texture: 2,
    quality: 'presentation',
  });
  expect(ctx.model.children[0]).toBe(mesh);
  expect(mesh.geometry).toBe(geometry);
  expect([ctx.renderer.toneMappingExposure, ctx.camera.fov]).toEqual([2, 60]);
  expect([
    mesh.material.map?.repeat.x,
    mesh.material.normalMap?.repeat.x,
    mesh.material.roughnessMap?.repeat.x,
  ]).toEqual([0.5, 0.5, 0.5]);
  expect(mesh.material.map?.anisotropy).toBe(4);
  disposeObject(ctx.model);
});
it('keeps settings available for late HDR loading and positions sun relative to target', () => {
  const ctx = context();
  applyRenderSettings(ctx, {
    ...defaultRenderSettings,
    azimuth: 90,
    elevation: 45,
    environment: 1.2,
  });
  const sun = ctx.scene.getObjectByName('residential-sun') as DirectionalLight;
  expect(sun.position.x).toBeGreaterThan(sun.target.position.x);
  expect(sun.position.z).toBeCloseTo(sun.target.position.z);
  expect(currentRenderSettings(ctx.scene).environment).toBe(1.2);
});
it('retains AO preference while clipped views and Edit quality suppress the pass', () => {
  expect(contactEnabled(defaultRenderSettings, 'interior')).toBe(true);
  expect(contactEnabled(defaultRenderSettings, 'section')).toBe(false);
  expect(contactEnabled(defaultRenderSettings, 'cutaway')).toBe(false);
  expect(contactEnabled({ ...defaultRenderSettings, quality: 'edit' }, 'exterior')).toBe(
    false,
  );
});
it('filters late model maps within GPU limits without changing authored UVs', () => {
  const ctx = context(),
    map = new DataTexture(new Uint8Array(4), 1, 1);
  map.repeat.set(3, 2);
  const mesh = new Mesh(new BoxGeometry(), new MeshStandardMaterial({ map, aoMap: map }));
  applyRenderSettings(ctx, {
    ...defaultRenderSettings,
    quality: 'presentation',
    texture: 2,
  });
  applyModelFiltering(ctx.scene, ctx.model.add(mesh));
  expect(map.anisotropy).toBe(4);
  applyRenderSettings(ctx, { ...defaultRenderSettings, quality: 'edit', texture: 2 });
  expect(map.anisotropy).toBe(2);
  expect([map.repeat.toArray(), map.version]).toEqual([[3, 2], 2]);
  disposeObject(ctx.model);
});
