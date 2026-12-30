import type { RenderSettings } from '@house/project-model';
import { Mesh, MeshStandardMaterial } from 'three';
import type { Texture, Group, Scene } from 'three';
import type { SceneContext } from '../scene-types';
import { renderQuality } from '../render-quality';
import { uploadAgain } from './surface-textures';
const limits = new WeakMap<Scene, number>();
export function updateSurfaceAppearance(
  ctx: SceneContext,
  settings: RenderSettings,
): void {
  const anisotropy = Math.min(
    renderQuality[settings.quality].anisotropy,
    ctx.renderer.capabilities.getMaxAnisotropy(),
  );
  limits.set(ctx.scene, anisotropy);
  applyModelFiltering(ctx.scene, ctx.model, settings.texture);
}

export function applyModelFiltering(scene: Scene, model: Group, scale = 1): void {
  const anisotropy = limits.get(scene);
  if (anisotropy === undefined) return;
  const visited = new Set<Texture>();
  model.traverse((object): void => {
    if (!(object instanceof Mesh)) return;
    const materials = Array.isArray(object.material)
      ? object.material
      : [object.material];
    for (const material of materials) applyMaterial(material, visited, scale, anisotropy);
  });
}
function applyMaterial(
  material: unknown,
  visited: Set<Texture>,
  scale: number,
  anisotropy: number,
): void {
  if (!(material instanceof MeshStandardMaterial)) return;
  for (const map of [
    material.map,
    material.normalMap,
    material.roughnessMap,
    material.metalnessMap,
    material.aoMap,
    material.emissiveMap,
    material.alphaMap,
  ]) {
    if (!map || visited.has(map)) continue;
    visited.add(map);
    if (map.userData['houseSurface']) map.repeat.set(1 / scale, 1 / scale);
    if (map.anisotropy !== anisotropy) {
      map.anisotropy = anisotropy;
      uploadAgain(map);
    }
  }
}
