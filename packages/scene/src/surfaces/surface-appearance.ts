import type { RenderSettings } from '@house/project-model';
import { Mesh, MeshStandardMaterial } from 'three';
import type { Texture } from 'three';
import type { SceneContext } from '../scene-types';
import { renderQuality } from '../render-quality';
export function updateSurfaceAppearance(
  ctx: SceneContext,
  settings: RenderSettings,
): void {
  const visited = new Set<Texture>();
  const anisotropy = Math.min(
    renderQuality[settings.quality].anisotropy,
    ctx.renderer.capabilities.getMaxAnisotropy(),
  );
  ctx.model.traverse((object): void => {
    if (!(object instanceof Mesh)) return;
    const materials = Array.isArray(object.material)
      ? object.material
      : [object.material];
    for (const material of materials)
      applyMaterial(material, visited, settings.texture, anisotropy);
  });
}
function applyMaterial(
  material: unknown,
  visited: Set<Texture>,
  scale: number,
  anisotropy: number,
): void {
  if (!(material instanceof MeshStandardMaterial)) return;
  for (const map of [material.map, material.normalMap, material.roughnessMap]) {
    if (!map?.userData['houseSurface'] || visited.has(map)) continue;
    visited.add(map);
    map.repeat.set(1 / scale, 1 / scale);
    if (map.anisotropy !== anisotropy) {
      map.anisotropy = anisotropy;
      map.needsUpdate = true;
    }
  }
}
