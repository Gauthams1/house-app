import { retainTextures } from './surfaces/texture-ownership';
import { Mesh } from 'three';
import type { Group, Material, BufferGeometry } from 'three';
import { clone } from 'three/addons/utils/SkeletonUtils.js';
import { disposeObject } from './dispose';
const models = new Map<string, Promise<Group>>();
export async function cachedModel(
  id: string,
  decode: () => Promise<Group>,
): Promise<Group> {
  let promise = models.get(id);
  if (!promise) {
    promise = decode().then(retainModel);
    models.set(id, promise);
    trimCache();
  }
  try {
    return copyModel(await promise);
  } catch (error) {
    models.delete(id);
    throw error;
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
function copyModel(source: Group): Group {
  const group = clone(source) as Group;
  group.traverse((child): void => {
    if (!(child instanceof Mesh)) return;
    child.geometry = (child.geometry as BufferGeometry).clone();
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
    const materials = Array.isArray(child.material)
      ? (child.material as Material[])
      : [child.material as Material];
    materials.forEach(retainTextures);
  });
  return group;
}
