import { Group, InstancedMesh, Mesh, BoxGeometry, MeshStandardMaterial } from 'three';
import { expect, it, vi } from 'vitest';
import { cachedModel } from './model-cache';
import { disposeObject } from './dispose';

it('keeps shared geometry alive across eviction until both placements close', async () => {
  const geometry = new BoxGeometry(),
    material = new MeshStandardMaterial(),
    disposed = vi.spyOn(geometry, 'dispose'),
    decode = vi.fn(() => Promise.resolve(new Group().add(new Mesh(geometry, material))));
  const a = await cachedModel('chair', decode),
    b = await cachedModel('chair', decode);
  expect(decode).toHaveBeenCalledOnce();
  expect((a.children[0] as Mesh).geometry).toBe(geometry);
  expect((a.children[0] as Mesh).material).not.toBe((b.children[0] as Mesh).material);
  for (let i = 0; i < 6; i++)
    disposeObject(await cachedModel(String(i), () => Promise.resolve(new Group())));
  disposeObject(a);
  expect(disposed).not.toHaveBeenCalled();
  disposeObject(b);
  expect(disposed).toHaveBeenCalledOnce();
});

it('releases per-instance buffers when retiring a palm or proxy layer', () => {
  const mesh = new InstancedMesh(new BoxGeometry(), new MeshStandardMaterial(), 10);
  const release = vi.spyOn(mesh, 'dispose');
  disposeObject(mesh);
  expect(release).toHaveBeenCalledOnce();
});

it('shares an in-flight tree even when many different models are queued', async () => {
  const decode = vi.fn(() => Promise.resolve(new Group()));
  const requests = ['tree', 'a', 'b', 'c', 'd', 'e', 'f', 'g', 'tree'];
  await Promise.all(requests.map((id) => cachedModel(id, decode)));
  expect(decode).toHaveBeenCalledTimes(8);
});
