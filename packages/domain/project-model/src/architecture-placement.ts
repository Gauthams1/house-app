import type { ModelElement } from './element-schema';
import { worldPoint } from './spatial-geometry';
import { nextElementId } from './building/building-initialize';
export function architecturalDraft(
  all: ModelElement[],
  levelId: string,
  type: NonNullable<ModelElement['architecture']>['type'],
  origin: { x: number; y: number },
): ModelElement {
  return {
    id: nextElementId(all, 'A'),
    name: type,
    kind: 'component',
    levelId,
    ...origin,
    width: type === 'column' ? 0.3 : 3,
    depth: type === 'column' ? 0.3 : 2,
    rotation: 0,
    height: type === 'column' ? 3 : 0.2,
    material: 'plaster',
    architecture: { type, offset: type === 'roof' ? 3 : 0, anchor: 'building' },
  };
}
export function slabVoidDraft(all: ModelElement[], room: ModelElement): ModelElement {
  const margin = Math.min(0.4, room.width / 4, room.depth / 4);
  const origin = worldPoint(room, { x: margin, y: margin });
  return {
    id: nextElementId(all, 'V'),
    name: 'Open to below',
    kind: 'void',
    levelId: room.levelId,
    roomId: room.id,
    ...origin,
    width: room.width - 2 * margin,
    depth: room.depth - 2 * margin,
    rotation: room.rotation,
    material: 'none',
    height: 0.15,
  };
}
