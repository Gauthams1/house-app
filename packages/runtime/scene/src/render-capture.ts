import type { SceneContext } from './scene-types';
/** Width of an exported image in pixels, unless the screen shows more or the device less. */
const WIDTH = 2560;
const busy = new WeakSet<SceneContext>();
/**
 * Saves the view as it stands, larger than on screen. It is drawn once at that size and
 * once more at the old one, both before the browser shows the next frame.
 */
export async function captureRender(
  ctx: SceneContext | undefined,
  draw: (plain: boolean) => void,
): Promise<Blob> {
  if (!ctx) throw new Error('3D is not ready.');
  if (busy.has(ctx)) throw new Error('An export is already running.');
  busy.add(ctx);
  const ratio = ctx.renderer.getPixelRatio();
  const image = encode(ctx, draw);
  // The browser has its copy by now, so the view goes back before anybody sees it.
  ctx.renderer.setPixelRatio(ratio);
  draw(false);
  try {
    return await image;
  } finally {
    busy.delete(ctx);
  }
}
async function encode(ctx: SceneContext, draw: (plain: boolean) => void): Promise<Blob> {
  const { renderer } = ctx;
  for (const ratio of captureRatios(ctx)) {
    renderer.setPixelRatio(ratio);
    draw(true);
    const gl = renderer.getContext();
    if (gl.getError() !== gl.OUT_OF_MEMORY) return await toBlob(renderer.domElement);
  }
  throw new Error('Not enough graphics memory for the image.');
}
/** From the wanted size down to the one on screen, for devices that run out of memory. */
export function captureRatios({ renderer }: Pick<SceneContext, 'renderer'>): number[] {
  const { clientWidth, clientHeight } = renderer.domElement;
  const shown = renderer.getPixelRatio();
  const side = Math.max(1, clientWidth, clientHeight);
  const largest = renderer.capabilities.maxTextureSize / side;
  // A little more, because the canvas cuts off fractions of a pixel.
  const wide = (WIDTH + 0.01) / Math.max(1, clientWidth);
  const wanted = Math.min(largest, Math.max(shown, wide));
  return wanted / 2 > shown ? [wanted, wanted / 2, shown] : [wanted, shown];
}
function toBlob(canvas: HTMLCanvasElement): Promise<Blob> {
  return new Promise((resolve, reject): void => {
    canvas.toBlob((blob): void => {
      if (blob) resolve(blob);
      else reject(new Error('PNG encoding failed.'));
    }, 'image/png');
  });
}
