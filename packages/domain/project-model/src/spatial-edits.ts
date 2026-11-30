import { isExplicitWall } from './topology/geometry';
import { editTopologyWall, assertTopologyDeletion } from './topology/edit';
import { rebaseAttachment, resolveAttachments } from './relationships/evaluate';
import { assertNoDependents } from './relationships/commands';
import type { ModelElement, Wall } from './element-schema';
import { traitsOf } from './element-schema';
import {
  localPoint,
  worldPoint,
  roomAt,
  resolveOpening,
  wallLength,
  walls,
} from './spatial-geometry';
export function changedElements(all: ModelElement[], next: ModelElement): ModelElement[] {
  if (isExplicitWall(next)) return resolveAttachments(editTopologyWall(all, next));
  const before = all.find((e): boolean => e.id === next.id);
  if (!before) return all;
  const updated = all.map((e): ModelElement => {
    if (e.id === next.id) return next;
    if (
      before.kind !== 'room' ||
      !traitsOf(e).roomHosted ||
      !!e.attachment ||
      (e.roomId ??
        roomAt(
          e,
          all.filter((r): boolean => (r.levelId ?? 'G') === (e.levelId ?? 'G')),
        )?.id) !== before.id
    )
      return e;
    const point = worldPoint(next, localPoint(before, e));
    return {
      ...e,
      ...point,
      roomId: next.id,
      rotation: e.rotation + next.rotation - before.rotation,
    };
  });
  const rebased = updated.map((e) =>
    e.id === next.id ? rebaseAttachment(e, updated) : e,
  );
  return resolveAttachments(rebased).map((e): ModelElement => resolveOpening(e, rebased));
}
export function deletedElements(all: ModelElement[], id: string): ModelElement[] {
  assertNoDependents(all, id);
  assertTopologyDeletion(all, id);
  return all
    .filter(
      (e): boolean =>
        e.id !== id &&
        e.opening?.roomId !== id &&
        !(e.kind === 'void' && e.roomId === id),
    )
    .map((e): ModelElement => ({
      ...e,
      ...(e.roomId === id ? { roomId: undefined } : {}),
      ...(e.opening?.destinationId === id
        ? { opening: { ...e.opening, destinationId: undefined } }
        : {}),
    }));
}
export function draggedElement(
  e: ModelElement,
  point: { x: number; y: number },
  all: ModelElement[],
): ModelElement {
  const host = all.find((room): boolean => room.id === e.opening?.roomId);
  if (!e.opening || !host)
    return {
      ...e,
      ...point,
      ...(e.kind === 'furniture'
        ? {
            roomId: roomAt(
              point,
              all.filter((r): boolean => (r.levelId ?? 'G') === (e.levelId ?? 'G')),
            )?.id,
          }
        : {}),
    };
  const local = localPoint(host, point);
  const distance = {
    north: Math.abs(local.y),
    south: Math.abs(local.y - host.depth),
    west: Math.abs(local.x),
    east: Math.abs(local.x - host.width),
  };
  const wall: Wall =
    [...walls].sort((a, b): number => distance[a] - distance[b])[0] ?? 'north';
  const offset = Math.max(
    0,
    Math.min(
      wallLength(host, wall) - e.width,
      wall === 'north' || wall === 'south' ? local.x : local.y,
    ),
  );
  return resolveOpening(
    {
      ...e,
      opening: { ...e.opening, wall, offset, hostWallId: host.wallBindings?.[wall] },
    },
    all,
  );
}
