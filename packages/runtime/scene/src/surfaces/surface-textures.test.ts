import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import type { Texture } from 'three';
import {
  clearSurfaceTextures,
  onSurface,
  surfaceTexture,
  uploadAgain,
} from './surface-textures';
class Bitmap {
  closed = false;
  close(): void {
    this.closed = true;
  }
}
class Pixels {
  constructor(readonly data: Uint8ClampedArray) {}
}
class Img {
  src = '';
  decode = (): Promise<void> => (allowed ? Promise.resolve() : Promise.reject(gone));
}
const gone = new Error('No such file');
/** Whether the file is there at all. */
let allowed = true;
const read = vi.fn<(url: string) => Promise<{ blob: () => Promise<string> }>>();
beforeEach(() => {
  allowed = true;
  read.mockReset().mockResolvedValue({ blob: () => Promise.resolve('picture') });
  vi.stubGlobal('ImageBitmap', Bitmap);
  vi.stubGlobal('ImageData', Pixels);
  vi.stubGlobal('Image', Img);
  vi.stubGlobal('fetch', read);
  vi.stubGlobal('createImageBitmap', () => Promise.resolve(new Bitmap()));
});
afterEach(() => {
  clearSurfaceTextures();
  vi.unstubAllGlobals();
});
/** What the graphics card would get, as three.js tells the texture about it. */
function upload(texture: Texture): unknown {
  const picture: unknown = texture.image;
  texture.onUpdate?.(texture);
  return picture;
}
it('shows the average colour first, then the picture, and has the view drawn again', async () => {
  const arrived = vi.fn();
  const stop = onSurface(arrived);
  const texture = surfaceTexture('oak.webp', true, 0x806042);
  expect(Array.from((upload(texture) as Pixels).data)).toEqual([128, 96, 66, 255]);
  await vi.waitFor(() => {
    expect(arrived).toHaveBeenCalledOnce();
  });
  const picture = upload(texture);
  expect(picture).toBeInstanceOf(Bitmap);
  expect((picture as Bitmap).closed).toBe(true);
  expect(texture.flipY).toBe(false);
  stop();
});
it('reads the picture again for another filter, because the decoded one is gone', async () => {
  const texture = surfaceTexture('oak.webp', true);
  await vi.waitFor(() => {
    expect(texture.image).toBeInstanceOf(Bitmap);
  });
  const first = upload(texture);
  uploadAgain(texture);
  await vi.waitFor(() => {
    expect(texture.image).not.toBe(first);
  });
  expect(read).toHaveBeenCalledTimes(2);
  expect((texture.image as Bitmap).closed).toBe(false);
});
it('shows a picture as an image where a window may not fetch files', async () => {
  read.mockRejectedValue(new Error('Not allowed'));
  const texture = surfaceTexture('oak.webp', true);
  await vi.waitFor(() => {
    expect(texture.image).toBeInstanceOf(Img);
  });
  expect(texture.flipY).toBe(true);
});
it('keeps the average colour when the file is missing', async () => {
  const arrived = vi.fn();
  const stop = onSurface(arrived);
  allowed = false;
  read.mockRejectedValue(gone);
  const texture = surfaceTexture('gone.webp', true, 0xff0000);
  await new Promise((resolve) => setTimeout(resolve, 5));
  expect(texture.image).toBeInstanceOf(Pixels);
  expect(arrived).not.toHaveBeenCalled();
  stop();
});
it('frees a picture that arrives after the view was closed', async () => {
  const late = new Bitmap();
  vi.stubGlobal('createImageBitmap', () => Promise.resolve(late));
  surfaceTexture('oak.webp', true);
  clearSurfaceTextures();
  await vi.waitFor(() => {
    expect(late.closed).toBe(true);
  });
});
