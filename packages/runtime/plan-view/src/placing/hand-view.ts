import {
  elementCentre,
  isExplicitWall,
  objectBox,
  swingDirection,
  wallPoint,
  worldPoint,
} from '@house/project-model';
import type { Box } from '@house/project-model';
import type { Element } from '@house/editor-state';
import type { Point } from '@house/scene';
import { pixelsPerMetre, toScreen } from '../plan-camera';
import type { PlanView } from '../plan-camera';
import { boxBetween } from './boxes';
import type { Snap, SnapFloor, SnapMode } from './snap-lines';
/** The point on the plan under a position in pixels from the top left of the drawing. */
export function toPlan(view: PlanView, { x, y }: Point): Point {
  const origin = toScreen(view, { x: 0, y: 0 });
  const scale = pixelsPerMetre(view);
  return { x: (x - origin.x) / scale, y: (y - origin.y) / scale };
}
/** An edge pulls over the same distance on the screen at every zoom, within reason. */
export function snapFor(view: PlanView, mode: SnapMode): Snap {
  const reach = mode === 'keys' ? 0.045 : Math.min(0.5, 10 / pixelsPerMetre(view));
  return { mode, reach };
}
/** The point that a piece is held by: its middle, on the wall for what is in a wall. */
export function gripOf(e: Element, { rooms }: SnapFloor): Point {
  const { opening } = e;
  const host = opening && rooms.find((r): boolean => r.id === opening.roomId);
  if (host) return wallPoint(host, opening.wall, opening.offset + e.width / 2);
  return isExplicitWall(e) ? worldPoint(e, { x: e.width / 2, y: 0 }) : elementCentre(e);
}
/** What a piece covers on the plan, with the swing of a door. */
export function coverOf(e: Element): Box {
  if (e.opening) {
    const reach = e.kind === 'door' ? swingDirection(e.opening) * e.width : 0;
    return boxBetween(
      worldPoint(e, { x: 0, y: 0 }),
      worldPoint(e, { x: reach, y: e.width }),
    );
  }
  if (!isExplicitWall(e)) return objectBox(e);
  const half = e.depth / 2;
  return boxBetween(
    worldPoint(e, { x: 0, y: -half }),
    worldPoint(e, { x: e.width, y: half }),
  );
}
/** The same box in pixels. */
export function onScreen(view: PlanView, box: Box): Box {
  return boxBetween(toScreen(view, box), toScreen(view, { x: box.right, y: box.bottom }));
}
