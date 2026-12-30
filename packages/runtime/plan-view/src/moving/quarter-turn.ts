import { isExplicitWall } from '@house/project-model';
import type { Element } from '@house/editor-state';
import { tidy } from '../figures/apply-figure';
import { middle } from '../geometry/footprint';
/** Rooms, walls and what sits in a wall keep their direction. */
export function canTurn(e: Element): boolean {
  return !e.opening && e.kind !== 'room' && !isExplicitWall(e);
}
/** The element turned by 90° clockwise about its middle. */
export function quarterTurn(e: Element): Element {
  const next = { ...e, rotation: (e.rotation + 90) % 360 };
  const [from, to] = [middle(e), middle(next)];
  return { ...next, x: tidy(e.x + from.x - to.x), y: tidy(e.y + from.y - to.y) };
}
