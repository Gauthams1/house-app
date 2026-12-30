import { Texture } from 'three';
import type { Material } from 'three';
const references = new WeakMap<Texture, number>();
export function retainTextures(material: Material): void {
  for (const value of Object.values(material))
    if (value instanceof Texture) retainTexture(value as Texture);
}
export function releaseTextures(material: Material): void {
  for (const value of Object.values(material))
    if (value instanceof Texture) releaseTexture(value as Texture);
}
export function releaseTexture(texture: Texture): void {
  const count = references.get(texture);
  if (count === undefined || count <= 1) {
    references.delete(texture);
    texture.dispose();
  } else references.set(texture, count - 1);
}

/** False once nothing uses the texture any more. */
export function retained(texture: Texture): boolean {
  return references.has(texture);
}
export function retainTexture(texture: Texture): void {
  references.set(texture, (references.get(texture) ?? 0) + 1);
}
