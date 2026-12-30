import { afterEach, expect, it } from 'vitest';
import { BoxGeometry, Group, Mesh, MeshStandardMaterial, PerspectiveCamera } from 'three';
import { surfaceMaterial } from './surfaces/surface-material';
import { surfaceSpec } from './surfaces/surface-spec';
import { clearSurfaceTextures } from './surfaces/surface-textures';
import { releaseTextures } from './surfaces/texture-ownership';
import { subjectPoints } from './camera-shot';
import { interiorWalls } from './meshes/interior-walls';
import { OcclusionMask } from './occlusion-mask';
afterEach(clearSurfaceTextures);
it('separates polished stone and rough plaster rather than giving every surface the same finish', () => {
  const marble = surfaceMaterial('MAT-004'),
    plaster = surfaceMaterial('MAT-002');
  expect(marble.roughness).toBeLessThan(plaster.roughness);
  expect(marble.clearcoat).toBeGreaterThan(plaster.clearcoat);
  expect(surfaceSpec('MAT-002')?.albedo).toBe('./library/SURF-plaster/albedo.jpg');
  expect(surfaceSpec('MAT-002')?.normal).toBe('./library/SURF-plaster/normal.jpg');
  releaseTextures(marble);
  releaseTextures(plaster);
});
function scene(): Group {
  const group = new Group(),
    mesh = new Mesh(new BoxGeometry(4, 3, 0.2), new MeshStandardMaterial());
  mesh.userData['wallSide'] = 'north';
  group.add(mesh);
  return group;
}
it('interior orbit reveals back walls and hides the walls facing the camera', () => {
  const model = scene(),
    camera = new PerspectiveCamera();
  model.userData['view'] = 'interior';
  camera.position.set(0, 2, -5);
  interiorWalls({ model, camera });
  expect(model.children[0]?.visible).toBe(false);
  camera.position.set(0, 2, 5);
  interiorWalls({ model, camera });
  expect(model.children[0]?.visible).toBe(true);
});
it('frames what is in view, without stairs that only arrive on the floor', () => {
  const shown = scene(),
    hidden = scene(),
    arriving = scene();
  hidden.visible = false;
  hidden.position.x = 100;
  arriving.userData['passing'] = true;
  arriving.position.x = 200;
  const points = subjectPoints(new Group().add(shown, hidden, arriving));
  expect(Math.max(...points.map((p) => p.x))).toBe(2);
});
it('AO masks transmissive panes and restores their visibility without revealing hidden panes', () => {
  const model = new Group(),
    glass = new Mesh(new BoxGeometry(), surfaceMaterial('glass'));
  model.add(glass);
  const mask = new OcclusionMask(model);
  mask.hide();
  expect(glass.visible).toBe(false);
  mask.restore();
  expect(glass.visible).toBe(true);
  checkHidden(mask, glass);
});
function checkHidden(mask: OcclusionMask, glass: Mesh): void {
  glass.visible = false;
  mask.hide();
  mask.restore();
  expect(glass.visible).toBe(false);
}
