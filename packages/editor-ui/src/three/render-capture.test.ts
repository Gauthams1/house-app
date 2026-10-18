import { expect, it, vi } from 'vitest';
import type { SceneContext } from './scene-types';
import { captureRender, finishCapture, cancelCapture } from './render-capture';
function context(blob: Blob | null): SceneContext {
  return {
    renderer: {
      domElement: {
        toBlob: vi.fn((callback: BlobCallback): void => {
          callback(blob);
        }),
      },
    },
  } as unknown as SceneContext;
}
it('captures once when the postprocessed frame is ready and rejects duplicate requests', async () => {
  const blob = new Blob(['image']),
    ctx = context(blob);
  const encode = vi.spyOn(ctx.renderer.domElement, 'toBlob');
  const result = captureRender(ctx);
  await expect(captureRender(ctx)).rejects.toThrow('already running');
  finishCapture(ctx);
  finishCapture(ctx);
  await expect(result).resolves.toBe(blob);
  expect(encode).toHaveBeenCalledOnce();
});
it('reports encoding failure and allows retry', async () => {
  const ctx = context(null),
    result = captureRender(ctx);
  finishCapture(ctx);
  await expect(result).rejects.toThrow('encoding failed');
  const retry = captureRender(ctx);
  cancelCapture(ctx);
  await expect(retry).rejects.toThrow('closed');
});
it('reports an unavailable viewport rather than hanging', async () => {
  await expect(captureRender(undefined)).rejects.toThrow('not ready');
});
