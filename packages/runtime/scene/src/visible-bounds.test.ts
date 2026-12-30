import { expect, it } from 'vitest';
import { BoxGeometry, Group, Mesh, MeshStandardMaterial, Vector3 } from 'three';
import { visibleBounds } from './visible-bounds';
function room(name: string, x: number): Group {
  const group = new Group();
  group.name = name;
  group.position.x = x;
  group.add(new Mesh(new BoxGeometry(2, 2, 2), new MeshStandardMaterial()));
  return group;
}
// Regression: 3D opened cropped because every room was measured at the origin until the
// first render had updated the world matrices.
it('measures placed rooms before anything has rendered', () => {
  const model = new Group();
  model.add(room('R1', 0), room('R2', 10));
  const bounds = visibleBounds(model);
  expect(bounds.min.x).toBeCloseTo(-1);
  expect(bounds.max.x).toBeCloseTo(11);
  expect(bounds.getCenter(new Vector3()).x).toBeCloseTo(5);
});
it('leaves site groups out of building views but keeps them in site and whole-house', () => {
  const model = new Group();
  const site = room('S1', 40);
  site.userData['site'] = true;
  model.add(room('R1', 0), site);
  expect(visibleBounds(model, 'exterior').max.x).toBeCloseTo(1);
  expect(visibleBounds(model, 'site').max.x).toBeCloseTo(41);
  expect(visibleBounds(model, 'stacked').max.x).toBeCloseTo(41);
});
