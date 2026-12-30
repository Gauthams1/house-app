import type { MountedScene } from '@house/scene';
type Step = Parameters<MountedScene['step']>[0];
const TURN = Math.PI / 24;
const steps: Record<string, Step> = {
  ArrowLeft: { right: -TURN },
  ArrowRight: { right: TURN },
  ArrowUp: { up: TURN },
  ArrowDown: { up: -TURN },
  '+': { nearer: 1.15 },
  '=': { nearer: 1.15 },
  '-': { nearer: 1 / 1.15 },
};
/** A canvas for the 3D picture. With the focus on it, keys turn the house and zoom. */
export function pictureCanvas(step: (by: Step) => void): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.tabIndex = 0;
  canvas.setAttribute('role', 'application');
  canvas.setAttribute(
    'aria-label',
    '3D picture of the house. Arrow keys turn it, plus and minus zoom.',
  );
  canvas.addEventListener('keydown', (event) => {
    const by = steps[event.key];
    if (!by || event.metaKey || event.ctrlKey || event.altKey) return;
    event.preventDefault();
    step(by);
  });
  return canvas;
}
