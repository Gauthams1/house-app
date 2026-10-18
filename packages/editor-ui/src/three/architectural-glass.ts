import { DoubleSide, MeshPhysicalMaterial } from 'three';
export function architecturalGlass(): MeshPhysicalMaterial {
  return new MeshPhysicalMaterial({
    color: 0xf0f7f5,
    metalness: 0,
    roughness: 0.012,
    transmission: 0.96,
    thickness: 0.012,
    ior: 1.5,
    attenuationColor: 0xc8e0d6,
    attenuationDistance: 12,
    envMapIntensity: 0.55,
    side: DoubleSide,
  });
}
