import type { MeshStandardMaterial } from 'three';
import { surfaceMaterial } from './surface-material';
import type { Element } from '@house/editor-state';
export function componentMaterial(e: Element): MeshStandardMaterial {
  const material = surfaceMaterial(e.material);
  if (e.architecture?.type === 'lawn') material.color.setHex(0xa7b09d);
  illuminate(material, e);
  return material;
}

function illuminate(m: MeshStandardMaterial, e: Element): void {
  if (e.architecture?.type !== 'light') return;
  m.emissive.setHex(0xffbf70);
  m.emissiveIntensity = 2;
}
