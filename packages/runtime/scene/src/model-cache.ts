import { retainGeometry } from './geometry-ownership';
import { retainTextures } from './surfaces/texture-ownership';
import { Mesh, Texture } from 'three';
import type { Group, Material, BufferGeometry } from 'three';
import { clone } from 'three/addons/utils/SkeletonUtils.js';
import { disposeObject } from './dispose';
const pending = new Map<string, Promise<Group>>();
const models = new Map<string, Promise<Group>>();
export async function cachedModel(
  id: string,
  decode: () => Promise<Group>,
): Promise<Group> {
  const hit = models.get(id);
  if (hit) {
    models.delete(id);
    models.set(id, hit);
    return copyModel(await hit);
  }
  return loadTemplate(id, decode);
}
async function loadTemplate(id: string, decode: () => Promise<Group>): Promise<Group> {
  const loading = pending.get(id) ?? decode().then(retainModel);
  pending.set(id, loading);
  try {
    const source = await loading;
    if (pending.get(id) === loading) {
      models.set(id, loading);
      trimCache();
    }
    return copyModel(source);
  } finally {
    pending.delete(id);
  }
}
function trimCache(): void {
  if (models.size <= 6) return;
  const oldest = models.entries().next().value;
  if (!oldest) return;
  models.delete(oldest[0]);
  void oldest[1].then(disposeObject).catch((): void => {
    return;
  });
}
/**
 * Gives back what the graphics card holds of the kept models. The decoded data stays, so
 * the next 3D view uploads it again without reading a file.
 */
export function releaseModels(): void {
  for (const model of models.values())
    void model.then(release).catch((): void => undefined);
}
function release(model: Group): void {
  model.traverse((child): void => {
    if (!(child instanceof Mesh)) return;
    (child.geometry as BufferGeometry).dispose();
    const materials = Array.isArray(child.material)
      ? (child.material as Material[])
      : [child.material as Material];
    for (const material of materials)
      for (const value of Object.values(material))
        if (value instanceof Texture) value.dispose();
  });
}
function copyModel(source: Group): Group {
  const group = clone(source) as Group;
  group.traverse((child): void => {
    if (!(child instanceof Mesh)) return;
    retainGeometry(child.geometry as BufferGeometry);
    child.material = Array.isArray(child.material)
      ? (child.material as Material[]).map((m): Material => copyMaterial(m))
      : copyMaterial(child.material as Material);
  });
  return group;
}

function copyMaterial(source: Material): Material {
  const material = source.clone();
  retainTextures(material);
  return material;
}

function retainModel(group: Group): Group {
  group.traverse((child): void => {
    if (!(child instanceof Mesh)) return;
    retainGeometry(child.geometry as BufferGeometry);
    const materials = Array.isArray(child.material)
      ? (child.material as Material[])
      : [child.material as Material];
    materials.forEach(retainTextures);
  });
  return group;
}
