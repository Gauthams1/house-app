import { expect, it, vi, beforeEach } from 'vitest';
import { Group, Scene, Mesh, BoxGeometry, MeshStandardMaterial, Texture } from 'three';
import type { Element } from '@house/editor-state';
import { queueModel } from './scene-model-loader';
import { prepareVegetation } from './surfaces/vegetation-materials';
const { load } = vi.hoisted(() => ({ load: vi.fn() }));
vi.mock('./load-model', () => ({ loadModel: load }));
beforeEach(() => {
  load.mockReset();
});
const plant: Element = {
  id: 'P',
  kind: 'component',
  name: 'Tree',
  x: 0,
  y: 0,
  width: 2,
  depth: 2,
  rotation: 0,
  material: 'foliage',
  architecture: { type: 'planting', anchor: 'site', offset: 0 },
};
function fixture(): {
  ctx: { model: Group; scene: Scene; generation: number };
  group: Group;
} {
  const ctx = { model: new Group(), scene: new Scene(), generation: 0 },
    group = new Group();
  ctx.model.add(group);
  return { ctx, group };
}
const actions = { furniture: vi.fn() };
it('loads a visible planting asset once and keeps it after view updates', async () => {
  const { ctx, group } = fixture(),
    model = new Group();
  load.mockResolvedValue(model);
  queueModel(ctx, group, plant, actions);
  queueModel(ctx, group, plant, actions);
  await vi.waitFor(() => {
    expect(group.userData['assetState']).toBe('ready');
  });
  queueModel(ctx, group, plant, actions);
  expect(load).toHaveBeenCalledOnce();
  expect(group.children).toContain(model);
});
it('shows no palm while a plant is on its way, but one where its file is missing', async () => {
  const { ctx, group } = fixture(),
    palm = new Mesh(new BoxGeometry(), new MeshStandardMaterial());
  group.add(palm);
  load.mockRejectedValue(new Error('No such file'));
  queueModel(ctx, group, plant, actions);
  expect(palm.visible).toBe(false);
  await vi.waitFor(() => {
    expect(group.userData['assetState']).toBe('failed');
  });
  expect(palm.visible).toBe(true);
  expect(actions.furniture).toHaveBeenLastCalledWith(0, ['Tree']);
});
it('does not load hidden planting or procedural furniture', () => {
  const { ctx, group } = fixture();
  group.visible = false;
  queueModel(ctx, group, plant, actions);
  group.visible = true;
  queueModel(
    ctx,
    group,
    { ...plant, kind: 'furniture', architecture: undefined, assetId: 'BUILTIN-BED' },
    actions,
  );
  expect(load).not.toHaveBeenCalled();
});
it('disposes a late planting result after the scene generation changes', async () => {
  const { ctx, group } = fixture(),
    mesh = new Mesh(new BoxGeometry(), new MeshStandardMaterial());
  const disposed = vi.spyOn(mesh.geometry, 'dispose');
  load.mockImplementation(async () => {
    await Promise.resolve();
    return new Group().add(mesh);
  });
  queueModel(ctx, group, plant, actions);
  ctx.generation += 1;
  await vi.waitFor(() => {
    expect(disposed).toHaveBeenCalledOnce();
  });
  expect(group.children).toHaveLength(0);
});
it('uses alpha-tested depth-writing foliage rather than blended leaf cards', () => {
  const material = new MeshStandardMaterial({ transparent: true, map: new Texture() });
  const group = new Group().add(new Mesh(new BoxGeometry(), material));
  prepareVegetation(group);
  expect([material.transparent, material.depthWrite, material.alphaTest]).toEqual([
    false,
    true,
    0.45,
  ]);
  material.map?.dispose();
  material.dispose();
});
