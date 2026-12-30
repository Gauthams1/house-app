import { Group, PerspectiveCamera, Scene, WebGLRenderer } from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { configureRenderer, addDaylight } from './render-lighting';
import type { RenderPipeline } from './render-pipeline';
import { GpuTimer } from './gpu-timer';
import { recordRender } from './scene-performance';
import { keepPicture } from './camera-shot';
import { onRedraw } from './redraw';
import type { SceneContext } from './scene-types';
export function createScene(canvas: HTMLCanvasElement): SceneContext {
  const renderer = new WebGLRenderer({ canvas });
  configureRenderer(renderer);
  const scene = new Scene();
  const camera = new PerspectiveCamera(45);
  const model = new Group();
  scene.add(model);
  // Places are brought up to date when something moved, not in every frame.
  scene.matrixWorldAutoUpdate = false;
  addDaylight(scene);
  const controls = new OrbitControls(camera, canvas);
  return { renderer, scene, camera, controls, model, generation: 0 };
}
function resizeScene({ renderer }: SceneContext): void {
  const { clientWidth, clientHeight } = renderer.domElement;
  renderer.setSize(Math.max(1, clientWidth), Math.max(1, clientHeight), false);
}
/** Draws when something changed, and with every new size of the canvas right away. */
export function runScene(ctx: SceneContext, pipeline: RenderPipeline): () => void {
  const gpu = new GpuTimer(ctx.renderer);
  let frame = 0;
  const draw = (): void => {
    cancelAnimationFrame(frame);
    frame = 0;
    const start = performance.now();
    ctx.renderer.info.reset();
    gpu.begin();
    pipeline.render();
    gpu.end();
    recordRender(ctx.renderer, performance.now() - start);
  };
  const later = (): void => {
    if (frame === 0) frame = requestAnimationFrame(draw);
  };
  const observer = new ResizeObserver((): void => {
    resizeScene(ctx);
    keepPicture(ctx);
    draw();
  });
  onRedraw(ctx.model, later);
  ctx.controls.addEventListener('change', later);
  observer.observe(ctx.renderer.domElement);
  return (): void => {
    observer.disconnect();
    onRedraw(ctx.model, () => undefined);
    cancelAnimationFrame(frame);
    gpu.dispose();
  };
}
