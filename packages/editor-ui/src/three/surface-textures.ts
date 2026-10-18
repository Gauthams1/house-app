import {
  Texture,
  TextureLoader,
  RepeatWrapping,
  SRGBColorSpace,
  NoColorSpace,
} from 'three';
import { retainTexture, releaseTexture } from './texture-ownership';
const textures = new Map<string, Texture>();
const LIMIT = 42;
export function surfaceTexture(url: string, color: boolean): Texture {
  const existing = textures.get(url);
  if (existing) {
    textures.delete(url);
    textures.set(url, existing);
    return existing;
  }
  return loadTexture(url, color);
}
function loadTexture(url: string, color: boolean): Texture {
  const texture =
    typeof document === 'undefined' ? new Texture() : new TextureLoader().load(url);
  texture.wrapS = texture.wrapT = RepeatWrapping;
  texture.colorSpace = color ? SRGBColorSpace : NoColorSpace;
  texture.anisotropy = 4;
  texture.userData['houseSurface'] = true;
  retainTexture(texture);
  textures.set(url, texture);
  trim();
  return texture;
}
function trim(): void {
  if (textures.size <= LIMIT) return;
  const first = textures.entries().next().value;
  if (!first) return;
  textures.delete(first[0]);
  releaseTexture(first[1]);
}
export function clearSurfaceTextures(): void {
  textures.forEach(releaseTexture);
  textures.clear();
}
export function surfaceTextureCount(): number {
  return textures.size;
}
