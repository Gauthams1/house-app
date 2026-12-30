import { Box3, MathUtils, Spherical, Vector3 } from 'three';
import type { Group, Plane } from 'three';
import type { BuildingView, CameraShot, SceneContext } from './scene-types';
import { framePoints, openingOf } from './camera-frame';
import { WHOLE_HOUSE_RISE } from './view-rules';
import { requestRedraw } from './redraw';
import { inPicture } from './scene-bounds';
/** Towards the camera. The house shows its street side, the front of the plot at y = 0. */
const directions: Record<BuildingView, [number, number, number]> = {
  exterior: [0.75, 0.32, -1],
  cutaway: [0.65, 0.7, -0.65],
  interior: [0.65, 0.95, -0.65],
  section: [1, 0, 0],
  site: [0, 1, 0.001],
  stacked: [Math.SQRT1_2, WHOLE_HOUSE_RISE, -Math.SQRT1_2],
  active: [0.65, 0.95, -0.65],
  roof: [0.6, 1.15, -0.8],
};
/** These stand a little low in the picture, like a model on a table. */
const standing = new Set<BuildingView>(['exterior', 'cutaway', 'interior']);
/** The earth hides everything below, in metres. */
const GROUND = -0.25;
type Host = Pick<SceneContext, 'camera' | 'controls' | 'model' | 'renderer' | 'shot'>;
/** Frames what the view shows, as large as the part of the canvas allows that is in sight. */
export function fitScene(ctx: Host, view: BuildingView, floor = 0): void {
  const place = canvasPlace(ctx);
  const { height } = place.canvas;
  const width = place.canvas.width - coveredWidth(ctx.renderer.domElement);
  const frame = framePoints(
    subjectPoints(ctx.model),
    new Vector3(...directions[view]),
    { width, height, open: openingOf(ctx.camera.fov) },
    standing.has(view),
  );
  apply(ctx, {
    view,
    floor,
    framed: true,
    ...place,
    position: frame.position.toArray(),
    target: frame.target.toArray(),
    lens: [width, height],
    cut: [frame.shift.x, frame.shift.y],
  });
}
/** The camera as it stands now, to come back to later. */
export function cameraShot({ shot, camera, controls }: Host): CameraShot | undefined {
  if (!shot) return undefined;
  const position = camera.position.toArray();
  const target = controls.target.toArray();
  const still = near(position, shot.position) && near(target, shot.target);
  return { ...shot, position, target, framed: shot.framed && still };
}
/** Takes up an earlier camera. The canvas may have another place or size by now. */
export function restoreShot(ctx: Host, shot: CameraShot): void {
  apply(ctx, shot);
  keepPicture(ctx);
}
/**
 * After the canvas changed. A tray that opens or closes uncovers more or less of the same
 * picture. In another window a framed view is framed again, any other keeps its camera.
 */
export function keepPicture(ctx: Host): void {
  const now = cameraShot(ctx);
  if (!now) return;
  const place = canvasPlace(ctx);
  if (near(now.window, place.window)) {
    const cut: [number, number] = [
      now.cut[0] + place.canvas.left - now.canvas.left,
      now.cut[1] + place.canvas.top - now.canvas.top,
    ];
    apply(ctx, { ...now, ...place, cut });
  } else if (now.framed) fitScene(ctx, now.view, now.floor);
  else apply(ctx, { ...now, ...place, ...rescaled(now, place.canvas) });
}
/** After something else took a place beside the canvas. The picture goes where it goes. */
export function moveAlong(ctx: Host): void {
  const now = cameraShot(ctx);
  if (now?.framed) fitScene(ctx, now.view, now.floor);
  else if (now) apply(ctx, { ...now, ...canvasPlace(ctx) });
}
/** Keeps the size of the subject while the angle of view changes. */
export function changeOpening(ctx: Host, fov: number): void {
  const now = cameraShot(ctx);
  const ratio = openingOf(ctx.camera.fov) / openingOf(fov);
  ctx.camera.fov = fov;
  if (!now || ratio === 1) return;
  if (now.framed) {
    fitScene(ctx, now.view, now.floor);
    return;
  }
  const from = new Vector3(...now.position).sub(ctx.controls.target);
  const position = ctx.controls.target.clone().addScaledVector(from, ratio).toArray();
  apply(ctx, { ...now, position });
}
/** Follows the current floor up or down. A camera that somebody placed keeps its view. */
export function followFloor(ctx: Host, floor: number): void {
  const now = cameraShot(ctx);
  if (!now || now.floor === floor) return;
  if (now.framed) {
    fitScene(ctx, now.view, floor);
    return;
  }
  const lift = ([x, y, z]: [number, number, number]): [number, number, number] => [
    x,
    y + floor - now.floor,
    z,
  ];
  apply(ctx, { ...now, floor, position: lift(now.position), target: lift(now.target) });
}
/** Turns around the subject, or comes nearer, without a pointer. */
export function stepCamera(
  ctx: Host,
  { right = 0, up = 0, nearer = 1 }: { right?: number; up?: number; nearer?: number },
): void {
  const { camera, controls } = ctx;
  const at = new Spherical().setFromVector3(camera.position.clone().sub(controls.target));
  at.theta -= right;
  at.phi = MathUtils.clamp(at.phi - up, 0.001, controls.maxPolarAngle);
  at.radius /= nearer;
  camera.position.setFromSpherical(at).add(controls.target);
  controls.update();
  requestRedraw(ctx.model);
}
function canvasPlace(ctx: Host): Pick<CameraShot, 'canvas' | 'window'> {
  const canvas = ctx.renderer.domElement;
  const { left, top } = canvas.getBoundingClientRect();
  const [width, height] = [canvas.clientWidth || 1, canvas.clientHeight || 1];
  return {
    canvas: { left, top, width, height },
    window: [window.innerWidth, window.innerHeight],
  };
}
/** A tray may float over the right side of the canvas. The style of the canvas says how far. */
function coveredWidth(canvas: HTMLElement): number {
  return parseFloat(getComputedStyle(canvas).scrollPaddingRight) || 0;
}
function near(a: number[], b: number[]): boolean {
  return a.every((value, i) => Math.abs(value - (b[i] ?? 0)) < 1e-3);
}
/** The same picture, larger or smaller, around the middle of the new canvas. */
function rescaled(
  { lens, cut, canvas }: CameraShot,
  next: CameraShot['canvas'],
): Pick<CameraShot, 'lens' | 'cut'> {
  const ratio = Math.min(next.width / canvas.width, next.height / canvas.height);
  return {
    lens: [lens[0] * ratio, lens[1] * ratio],
    cut: [
      (cut[0] + canvas.width / 2) * ratio - next.width / 2,
      (cut[1] + canvas.height / 2) * ratio - next.height / 2,
    ],
  };
}
function apply(ctx: Host, shot: CameraShot): void {
  const { camera, controls } = ctx;
  const { width, height } = shot.canvas;
  ctx.shot = shot;
  camera.setViewOffset(...shot.lens, ...shot.cut, width, height);
  camera.position.fromArray(shot.position);
  controls.target.fromArray(shot.target);
  controls.maxPolarAngle = Math.PI * (shot.view === 'section' ? 0.5 : 0.49);
  controls.panSpeed = height / shot.lens[1];
  controls.update();
  requestRedraw(ctx.model);
}
/** Corners of all there is to see. Stairs that only arrive on this floor do not count. */
export function subjectPoints(model: Group): Vector3[] {
  model.updateWorldMatrix(true, true);
  const cut = (model.userData['plane'] as Plane | undefined)?.constant ?? Infinity;
  const ground = model.userData['ground'] === true ? GROUND : -Infinity;
  const seen = new Box3(
    new Vector3(-Infinity, ground, -Infinity),
    new Vector3(cut, Infinity, Infinity),
  );
  return model.children
    .filter((group) => inPicture(group) && group.userData['passing'] !== true)
    .map((group) => new Box3().setFromObject(group).intersect(seen))
    .filter((box) => !box.isEmpty())
    .flatMap(({ min, max }) => corners(min, max));
}
function corners(a: Vector3, b: Vector3): Vector3[] {
  return Array.from(
    { length: 8 },
    (_, i) => new Vector3(i & 1 ? a.x : b.x, i & 2 ? a.y : b.y, i & 4 ? a.z : b.z),
  );
}
