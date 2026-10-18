import type { SceneActions } from './scene-types';
export function contextFeedback(
  canvas: HTMLCanvasElement,
  actions: SceneActions,
): () => void {
  const lost = (event: Event): void => {
    event.preventDefault();
    actions.status(
      '3D graphics context lost. Your model is safe; switch to 2D Plan while it recovers.',
    );
  };
  const restored = (): void => {
    actions.status('3D graphics restored.');
  };
  canvas.addEventListener('webglcontextlost', lost);
  canvas.addEventListener('webglcontextrestored', restored);
  return (): void => {
    canvas.removeEventListener('webglcontextlost', lost);
    canvas.removeEventListener('webglcontextrestored', restored);
  };
}
