import { MeshPhysicalMaterial, Vector2 } from 'three';
import { architecturalGlass } from '../meshes/architectural-glass';
import { finishProfile } from '../meshes/finish-profile';
import { surfaceSpec } from './surface-spec';
import { surfaceTexture } from './surface-textures';
import { retainTextures } from './texture-ownership';
const colors: Record<string, number> = {
  plaster: 0xe4dfd2,
  timber: 0xa47a4e,
  stone: 0xbcb4a3,
  glass: 0xa7cdd5,
  solar: 0x233a57,
  lawn: 0x8d9c6a,
  metal: 0x414946,
};
/** Stand in for a normal map and a roughness map that are still on their way. */
const [FLAT, ROUGH] = [0x8080ff, 0xc8c8c8];
export function surfaceMaterial(finish: string): MeshPhysicalMaterial {
  if (finish === 'glass') return architecturalGlass();
  const spec = surfaceSpec(finish),
    profile = finishProfile(finish);
  const material = new MeshPhysicalMaterial({
    color: spec ? 0xffffff : (colors[finish] ?? 0xbeb8a8),
    roughness: profile.roughness,
    clearcoat: profile.clearcoat,
    clearcoatRoughness: profile.coatRoughness,
    metalness: finish === 'metal' ? 0.65 : 0,
  });
  if (spec) {
    material.map = surfaceTexture(spec.albedo, true, spec.average);
    if (spec.normal) material.normalMap = surfaceTexture(spec.normal, false, FLAT);
    if (spec.roughness)
      material.roughnessMap = surfaceTexture(spec.roughness, false, ROUGH);
    material.normalScale = new Vector2(profile.normal, profile.normal);
  }
  retainTextures(material);
  return material;
}
