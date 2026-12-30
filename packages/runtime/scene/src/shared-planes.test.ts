import { expect, it, vi } from 'vitest';
import { Box3, Group, Mesh, Scene } from 'three';
import type { Object3D } from 'three';
import { villaState } from './meshes/large-building-fixture';
import { updateScene } from './update-scene';

const axes = ['x', 'y', 'z'] as const;
interface Part {
  id: string;
  kind: string;
  box: Box3;
}
function partsOf(group: Object3D, kind: string): Part[] {
  const parts: Part[] = [];
  group.traverse((mesh) => {
    if (mesh instanceof Mesh)
      parts.push({ id: group.name, kind, box: new Box3().setFromObject(mesh) });
  });
  return parts;
}
function villa(): Part[] {
  const state = villaState('exterior');
  const ctx = { model: new Group(), scene: new Scene(), generation: 0 };
  updateScene(ctx, state, { furniture: vi.fn() });
  ctx.model.updateMatrixWorld(true);
  const kinds = new Map(state.elements.map((e) => [e.id, e.kind]));
  return ctx.model.children.flatMap((group) =>
    partsOf(group, kinds.get(group.name) ?? ''),
  );
}
/** The sides on which both have a face in one plane. The underside of a floor counts. */
function sharedSides(a: Box3, b: Box3): string[] {
  const over = (k: 'x' | 'y' | 'z'): number =>
    Math.min(a.max[k], b.max[k]) - Math.max(a.min[k], b.min[k]);
  return axes.flatMap((axis) => {
    if (axes.some((other) => other !== axis && over(other) < 0.01)) return [];
    const same = (end: 'min' | 'max'): boolean =>
      Math.abs(a[end][axis] - b[end][axis]) < 0.0009;
    return [...(same('min') ? [`-${axis}`] : []), ...(same('max') ? [`+${axis}`] : [])];
  });
}
it('keeps components, stairs, ramps and windows out of the planes of rooms', () => {
  const parts = villa();
  const rooms = parts.filter((p) => p.kind === 'room');
  const others = parts.filter((p) =>
    ['component', 'stair', 'ramp', 'window'].includes(p.kind),
  );
  expect(rooms.length).toBeGreaterThan(100);
  expect(others.length).toBeGreaterThan(100);
  const shared: string[] = [];
  for (const part of others)
    for (const room of rooms)
      for (const side of sharedSides(part.box, room.box))
        shared.push(`${part.kind} ${part.id} and ${room.id} at ${side}`);
  expect([...new Set(shared)]).toEqual([]);
});
it('makes the run below a stair wider than its treads', () => {
  const stair = villaState('exterior').elements.find((e) => e.kind === 'stair');
  if (!stair) throw new Error('No stair');
  const edge = stair.x + stair.width;
  const beyond = villa()
    .filter((part) => part.id === stair.id)
    .map((part) => (part.box.max.x - edge).toFixed(4));
  expect(beyond).toContain('0.0000');
  expect(beyond).toContain('0.0040');
});
