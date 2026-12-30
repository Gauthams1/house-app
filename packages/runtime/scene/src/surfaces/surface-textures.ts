import { NoColorSpace, RepeatWrapping, SRGBColorSpace, Texture } from 'three';
import { releaseTexture, retained, retainTexture } from './texture-ownership';
const textures = new Map<string, Texture>();
const listeners = new Set<() => void>();
const LIMIT = 42;
/** Calls back when a picture has arrived. Returns a function that ends this. */
export function onSurface(arrived: () => void): () => void {
  listeners.add(arrived);
  return (): void => {
    listeners.delete(arrived);
  };
}
/** A picture of a surface. Until it has arrived, one pixel in its average colour is there. */
export function surfaceTexture(url: string, color: boolean, average = 0xffffff): Texture {
  const existing = textures.get(url);
  if (existing) {
    textures.delete(url);
    textures.set(url, existing);
    return existing;
  }
  return newTexture(url, color, average);
}
function newTexture(url: string, color: boolean, average: number): Texture {
  const texture = blankTexture(url, color);
  retainTexture(texture);
  textures.set(url, texture);
  trim();
  if (typeof createImageBitmap !== 'undefined') {
    show(texture, pixel(average));
    void load(texture, url);
  }
  return texture;
}
function blankTexture(url: string, color: boolean): Texture {
  const texture = new Texture();
  texture.wrapS = texture.wrapT = RepeatWrapping;
  texture.colorSpace = color ? SRGBColorSpace : NoColorSpace;
  texture.anisotropy = 4;
  texture.onUpdate = forget;
  Object.assign(texture.userData, { houseSurface: true, url });
  return texture;
}
function pixel(colour: number): ImageData {
  const rgb = [colour >> 16, (colour >> 8) & 255, colour & 255];
  return new ImageData(new Uint8ClampedArray([...rgb, 255]), 1, 1);
}
/** A new setting of a texture reaches the graphics card only together with the picture. */
export function uploadAgain(texture: Texture): void {
  const { url, arrived } = texture.userData as { url?: string; arrived?: true };
  if (url && arrived) void load(texture, url);
  else if (!url && texture.image) texture.needsUpdate = true;
}
async function load(texture: Texture, url: string): Promise<void> {
  const picture = await read(url).catch(() => undefined);
  if (!picture) return; // The average colour stays.
  if (!retained(texture)) {
    free(picture);
    return;
  }
  show(texture, picture);
  texture.userData['arrived'] = true;
  for (const arrived of listeners) arrived();
}
/** Reads and decodes a picture beside the main thread, so the scene stays in motion. */
async function read(url: string): Promise<ImageBitmap | HTMLImageElement> {
  try {
    const response = await fetch(url);
    return await createImageBitmap(await response.blob(), {
      imageOrientation: 'flipY',
      premultiplyAlpha: 'none',
      colorSpaceConversion: 'none',
    });
  } catch {
    // A window that may not fetch files can still show them as an image.
    const image = new Image();
    image.src = url;
    await image.decode();
    return image;
  }
}
function show(texture: Texture, picture: TexImageSource): void {
  // Another size needs another place on the graphics card.
  texture.dispose();
  texture.image = picture;
  texture.flipY = !(picture instanceof ImageBitmap);
  texture.needsUpdate = true;
}
/** The graphics card has the picture now, so the decoded one is not needed any more. */
function forget(texture: Texture): void {
  free(texture.image as TexImageSource);
}
function free(picture: TexImageSource): void {
  if (picture instanceof ImageBitmap) picture.close();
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
