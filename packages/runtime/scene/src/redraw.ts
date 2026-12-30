import type { Group } from 'three';
const drawings = new WeakMap<Group, () => void>();
/** Says how the picture of this model is drawn again. */
export function onRedraw(model: Group, draw: () => void): void {
  drawings.set(model, draw);
}
/** The picture is out of date. A view that stands still is not drawn, so it costs nothing. */
export function requestRedraw(model: Group): void {
  drawings.get(model)?.();
}
/** The light changed: only its shadows are out of date. */
export function requestShadows(model: Group): void {
  model.userData['shaded'] = false;
  requestRedraw(model);
}
/** Something moved, came or went. */
export function modelChanged(model: Group): void {
  model.userData['version'] = modelVersion(model) + 1;
  requestShadows(model);
}
/** Counts the changes of what stands in the model. */
export function modelVersion(model: Group): number {
  return Number(model.userData['version'] ?? 0);
}
