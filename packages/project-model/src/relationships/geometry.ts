import { traitsOf } from '../element-schema';
import type { ModelElement } from '../element-schema';
import type { Attachment } from './schema';
import { localPoint, worldPoint } from '../spatial-geometry';
export function elementOffset(e: ModelElement): number {
  return e.elevationOffset ?? e.architecture?.offset ?? 0;
}
export function hostOffset(host: ModelElement, frame: Attachment['frame']): number {
  return (
    elementOffset(host) +
    (frame === 'top' ? (host.height ?? (host.kind === 'room' ? 2.8 : 0)) : 0)
  );
}
export function localPlacement(
  e: ModelElement,
  host: ModelElement,
  frame: Attachment['frame'],
): Attachment['local'] {
  return {
    ...localPoint(host, e),
    z: elementOffset(e) - hostOffset(host, frame),
    rotation: e.rotation - host.rotation,
  };
}
export function placeAttached(e: ModelElement, host: ModelElement): ModelElement {
  const a = e.attachment;
  if (!a) return e;
  return {
    ...e,
    ...worldPoint(host, a.local),
    rotation: host.rotation + a.local.rotation,
    elevationOffset: hostOffset(host, a.frame) + a.local.z,
  };
}
export function attachmentSupported(e: ModelElement): boolean {
  return traitsOf(e).attachable;
}
