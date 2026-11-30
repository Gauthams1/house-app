import type { SceneContext } from './scene-types';
interface Capture {
  timer: ReturnType<typeof setTimeout>;
  resolve: (blob: Blob) => void;
  reject: (error: Error) => void;
}
const requests = new WeakMap<object, Capture>();
export function captureRender(ctx: SceneContext | undefined): Promise<Blob> {
  if (!ctx) return Promise.reject(new Error('3D is not ready.'));
  if (requests.has(ctx))
    return Promise.reject(new Error('An export is already running.'));
  return new Promise((resolve, reject): void => {
    const timer = setTimeout((): void => {
      requests.delete(ctx);
      reject(new Error('Render timed out. Keep the view visible and retry.'));
    }, 15000);
    requests.set(ctx, { resolve, reject, timer });
  });
}
export function finishCapture(ctx: SceneContext): void {
  const request = requests.get(ctx);
  if (!request) return;
  requests.delete(ctx);
  clearTimeout(request.timer);
  try {
    ctx.renderer.domElement.toBlob((blob): void => {
      if (blob) request.resolve(blob);
      else request.reject(new Error('PNG encoding failed. Please retry.'));
    }, 'image/png');
  } catch {
    request.reject(new Error('Image capture failed. Please retry.'));
  }
}
export function cancelCapture(ctx: SceneContext): void {
  const request = requests.get(ctx);
  if (request) clearTimeout(request.timer);
  request?.reject(new Error('3D view closed before capture.'));
  requests.delete(ctx);
}
