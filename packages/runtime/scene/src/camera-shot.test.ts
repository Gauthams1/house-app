import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { Group, PerspectiveCamera, Scene, Vector3 } from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import {
  cameraShot,
  changeOpening,
  fitScene,
  followFloor,
  keepPicture,
  moveAlong,
  restoreShot,
  stepCamera,
  subjectPoints,
} from './camera-shot';
import { marginOf } from './camera-frame';
import { villaState } from './meshes/large-building-fixture';
import type { BuildingView, SceneContext } from './scene-types';
import { updateScene } from './update-scene';
vi.mock('./load-model', () => ({
  loadModel: (): Promise<never> => new Promise(() => undefined),
}));
beforeEach(() => {
  vi.stubGlobal('window', { innerWidth: 1440, innerHeight: 900 });
  coverRight('auto');
});
afterEach(() => {
  vi.unstubAllGlobals();
});
/** How much of the right side a floating tray covers, as the browser says it. */
function coverRight(scrollPaddingRight: string): void {
  vi.stubGlobal('getComputedStyle', () => ({ scrollPaddingRight }));
}
interface Stage {
  ctx: SceneContext;
  canvas: { left: number; top: number; width: number; height: number };
}
const lens = { width: 864, height: 737 };
/** The villa on a canvas between two trays. */
function stage(view: BuildingView): Stage {
  const canvas = { left: 248, top: 96, ...lens };
  const domElement = {
    getBoundingClientRect: (): Stage['canvas'] => canvas,
    get clientWidth(): number {
      return canvas.width;
    },
    get clientHeight(): number {
      return canvas.height;
    },
  };
  const camera = new PerspectiveCamera(45);
  const ctx = {
    camera,
    controls: new OrbitControls(camera, null),
    model: new Group(),
    scene: new Scene(),
    renderer: { domElement },
    generation: 0,
  } as unknown as SceneContext;
  updateScene(ctx, villaState(view), { furniture: vi.fn() });
  fitScene(ctx, view);
  return { ctx, canvas };
}
/** Where the corners of the subject are in the window, in pixels. */
function corners({ ctx, canvas }: Stage): { x: number; y: number }[] {
  ctx.camera.updateMatrixWorld();
  return subjectPoints(ctx.model).map((point) => {
    const { x, y } = point.project(ctx.camera);
    return {
      x: canvas.left + ((x + 1) / 2) * canvas.width,
      y: canvas.top + ((1 - y) / 2) * canvas.height,
    };
  });
}
/** The picture is where it was, or that much further to the right. */
function expectPicture(at: Stage, before: { x: number; y: number }[], right = 0): void {
  corners(at).forEach((point, i) => {
    expect(point.x).toBeCloseTo((before[i]?.x ?? 0) + right, 3);
    expect(point.y).toBeCloseTo(before[i]?.y ?? 0, 3);
  });
}
function edges(at: Stage): Record<'left' | 'right' | 'top' | 'bottom', number> {
  const [xs, ys] = [corners(at).map((p) => p.x), corners(at).map((p) => p.y)];
  const { left, top, width, height } = at.canvas;
  return {
    left: Math.min(...xs) - left,
    right: left + width - Math.max(...xs),
    top: Math.min(...ys) - top,
    bottom: top + height - Math.max(...ys),
  };
}
const views: BuildingView[] = [
  ...(['exterior', 'cutaway', 'interior', 'section'] as const),
  ...(['site', 'stacked', 'active', 'roof'] as const),
];
const sizes = [
  [864, 737],
  [624, 537],
  [400, 455],
  [1312, 586],
];
it.each(views)('frames all of the house with a small margin: %s', (view) => {
  const at = stage(view);
  for (const [width = 1, height = 1] of sizes) {
    Object.assign(at.canvas, { width, height });
    fitScene(at.ctx, view);
    const free = edges(at);
    const margin = marginOf({ width, height, open: 1 });
    expect(Math.min(...Object.values(free))).toBeGreaterThan(margin - 1);
    // As large as possible: the subject fills the picture from side to side one way.
    expect(
      Math.min(free.left + free.right, free.top + free.bottom) - margin * 2,
    ).toBeLessThan(2);
  }
});
it.each(views)('frames the house beside a tray that floats over it: %s', (view) => {
  coverRight('302px');
  const at = stage(view);
  const free = edges(at);
  const margin = marginOf({ width: lens.width - 302, height: lens.height, open: 1 });
  expect(free.right).toBeGreaterThan(302 + margin - 1);
  expect(Math.min(...Object.values(free))).toBeGreaterThan(margin - 1);
});
it('stands the views from outside a little below the middle of the picture', () => {
  const { top, bottom } = edges(stage('exterior'));
  expect(bottom).toBeGreaterThan(2 * marginOf({ ...lens, open: 1 }));
  expect(top).toBeGreaterThan(1.5 * bottom);
  const cut = edges(stage('section'));
  expect(cut.top).toBeCloseTo(cut.bottom, 0);
});
it('keeps the picture where it is while a tray opens or hides', () => {
  const at = stage('exterior');
  const before = corners(at);
  const from = at.ctx.camera.position.clone();
  Object.assign(at.canvas, { left: 0, width: 1112 });
  keepPicture(at.ctx);
  expectPicture(at, before);
  expect(at.ctx.camera.position.distanceTo(from)).toBeCloseTo(0);
});
it.each([1, 1.3])(
  'takes the picture along with the canvas, zoomed %s times',
  (nearer) => {
    const at = stage('exterior');
    stepCamera(at.ctx, { nearer });
    const before = corners(at);
    at.canvas.left -= 288;
    moveAlong(at.ctx);
    expectPicture(at, before, -288);
    // A tray that opens later covers a part of the picture where it is by then.
    at.canvas.width -= 200;
    keepPicture(at.ctx);
    expectPicture(at, before, -288);
  },
);
it('frames again in another window, unless somebody moved the camera', () => {
  const [framed, moved] = [stage('exterior'), stage('exterior')];
  stepCamera(moved.ctx, { right: 0.4, nearer: 1.3 });
  const placed = moved.ctx.camera.position.clone();
  vi.stubGlobal('window', { innerWidth: 800, innerHeight: 600 });
  for (const at of [framed, moved]) {
    Object.assign(at.canvas, { left: 200, width: 400, height: 455 });
    keepPicture(at.ctx);
  }
  expect(Math.min(...Object.values(edges(framed)))).toBeGreaterThan(12);
  expect(moved.ctx.camera.position.distanceTo(placed)).toBeCloseTo(0);
  expect(cameraShot(moved.ctx)?.framed).toBe(false);
});
it('gives back the camera of an earlier visit, also beside other trays', () => {
  const at = stage('cutaway');
  stepCamera(at.ctx, { right: 1, up: -0.2, nearer: 1.2 });
  const before = corners(at);
  const shot = cameraShot(at.ctx);
  const later = stage('cutaway');
  Object.assign(later.canvas, { left: 0, width: 1112 });
  if (shot) restoreShot(later.ctx, shot);
  expectPicture(later, before);
});
it('goes up with the current floor and keeps a camera that somebody placed', () => {
  const { ctx } = stage('active');
  stepCamera(ctx, { right: 0.5 });
  const [camera, target] = [ctx.camera.position.clone(), ctx.controls.target.clone()];
  followFloor(ctx, 3.45);
  const up = new Vector3(0, 3.45, 0);
  expect(ctx.camera.position.distanceTo(camera.add(up))).toBeCloseTo(0);
  expect(ctx.controls.target.distanceTo(target.add(up))).toBeCloseTo(0);
  expect(cameraShot(ctx)?.floor).toBe(3.45);
});
it('keeps the size of the house while the field of view changes', () => {
  const [framed, moved] = [stage('exterior'), stage('exterior')];
  stepCamera(moved.ctx, { right: 0.4, nearer: 1.4 });
  const reach = (at: Stage): number =>
    Math.tan((at.ctx.camera.fov * Math.PI) / 360) *
    at.ctx.camera.position.distanceTo(at.ctx.controls.target);
  const before = reach(moved);
  for (const { ctx } of [framed, moved]) changeOpening(ctx, 70);
  expect(reach(moved)).toBeCloseTo(before);
  expect(Math.min(...Object.values(edges(framed)))).toBeGreaterThan(25);
  expect(framed.ctx.camera.fov).toBe(70);
});
