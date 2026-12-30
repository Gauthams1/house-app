import { expect, it, vi } from 'vitest';
import type { SceneContext } from './scene-types';
import { captureRatios, captureRender } from './render-capture';
interface Device {
  blob: Blob | null;
  /** Largest pixel ratio the device has memory for. */
  room?: number;
  width?: number;
  limit?: number;
}
function context({ blob, room = 99, width = 1000, limit = 16384 }: Device): SceneContext {
  let ratio = 1.5;
  const canvas = {
    clientWidth: width,
    clientHeight: 800,
    toBlob: vi.fn((done: BlobCallback): void => {
      queueMicrotask((): void => {
        done(blob);
      });
    }),
  };
  return {
    renderer: {
      domElement: canvas,
      capabilities: { maxTextureSize: limit },
      getPixelRatio: (): number => ratio,
      setPixelRatio: (next: number): void => {
        ratio = next;
      },
      getContext: () => ({
        OUT_OF_MEMORY: 1285,
        getError: (): number => (ratio > room ? 1285 : 0),
      }),
    },
  } as unknown as SceneContext;
}
it('draws once at the size of the image and puts the view back before the next frame', async () => {
  const blob = new Blob(['image']),
    ctx = context({ blob }),
    drawn: [number, boolean][] = [];
  const result = captureRender(ctx, (plain): void => {
    drawn.push([ctx.renderer.getPixelRatio(), plain]);
  });
  expect(drawn.map(([ratio, plain]) => [Math.floor(1000 * ratio), plain])).toEqual([
    [2560, true],
    [1500, false],
  ]);
  await expect(captureRender(ctx, vi.fn())).rejects.toThrow('already running');
  await expect(result).resolves.toBe(blob);
});
it('takes a smaller image where the graphics memory ends', async () => {
  const blob = new Blob(['image']),
    ctx = context({ blob, room: 2 }),
    draw = vi.fn();
  await expect(captureRender(ctx, draw)).resolves.toBe(blob);
  expect(draw).toHaveBeenCalledTimes(3);
  await expect(captureRender(context({ blob, room: 1 }), draw)).rejects.toThrow('memory');
});
it('reports a failed image and can be asked again', async () => {
  const ctx = context({ blob: null });
  await expect(captureRender(ctx, vi.fn())).rejects.toThrow('encoding failed');
  await expect(captureRender(ctx, vi.fn())).rejects.toThrow('encoding failed');
  await expect(captureRender(undefined, vi.fn())).rejects.toThrow('not ready');
});
it('never goes below the size on screen or beyond the device', () => {
  expect(captureRatios(context({ blob: null, width: 3000 }))).toEqual([1.5, 1.5]);
  expect(captureRatios(context({ blob: null, limit: 2000 }))[0]).toBe(2);
});
