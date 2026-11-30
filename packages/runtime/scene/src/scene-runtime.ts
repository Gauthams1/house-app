import { configureRenderer, addDaylight } from './render-lighting';
import { refreshShadows } from './shadow-refresh';
import { RenderPipeline } from './render-pipeline';
import { GpuTimer } from './gpu-timer';
import { recordRender } from './scene-performance';
import type { Material } from 'three';
import { Color, Scene, PerspectiveCamera, WebGLRenderer, Group, GridHelper } from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import type { SceneContext } from './scene-types';
export function createScene(canvas: HTMLCanvasElement): SceneContext {
  const renderer = new WebGLRenderer({ canvas, antialias: true });
  configureRenderer(renderer);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  const scene = new Scene();
  const camera = new PerspectiveCamera(45, 1, 0.05, 1000);
  const controls = new OrbitControls(camera, canvas);
  const model = new Group();
  scene.add(model);
  addLights(scene);
  return { renderer, scene, camera, controls, model, generation: 0 };
}
function addLights(scene: Scene): void {
  addDaylight(scene);
  const grid = new GridHelper(40, 40, 0x6c776c, 0x6c776c);
  grid.name = 'drawing-grid';
  const materials: Material[] = Array.isArray(grid.material)
    ? (grid.material as Material[])
    : [grid.material];
  materials.forEach((material): void => {
    material.transparent = true;
    material.opacity = 0.18;
  });
  scene.add(grid);
}
export function resizeScene(ctx: SceneContext): void {
  const canvas = ctx.renderer.domElement;
  ctx.camera.aspect = canvas.clientWidth / Math.max(1, canvas.clientHeight);
  ctx.camera.updateProjectionMatrix();
  ctx.renderer.setSize(canvas.clientWidth, canvas.clientHeight, false);
}
export function animateScene(ctx: SceneContext): () => void {
  let frame = 0;
  resizeScene(ctx);
  const gpu = new GpuTimer(ctx.renderer),
    pipeline = new RenderPipeline(ctx);
  function draw(): void {
    ctx.controls.update();
    refreshShadows(ctx.renderer, ctx.model);
    gpu.begin();
    const start = performance.now();
    ctx.renderer.info.reset();
    pipeline.render();
    gpu.end();
    recordRender(ctx.renderer, performance.now() - start);
    frame = requestAnimationFrame(draw);
  }
  const observer = new ResizeObserver((): void => {
    resizeScene(ctx);
    pipeline.resize();
  });
  observer.observe(ctx.renderer.domElement);
  resizeScene(ctx);
  draw();
  return (): void => {
    cancelAnimationFrame(frame);
    observer.disconnect();
    gpu.dispose();
    pipeline.dispose();
  };
}
export function sceneAppearance(ctx: Pick<SceneContext, 'scene'>, dark: boolean): void {
  ctx.scene.background = new Color(dark ? 0x15171a : 0xf7f5ee);
}
