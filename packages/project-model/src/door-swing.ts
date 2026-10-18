import type { Opening } from './element-schema';
export function swingDirection(opening: Opening | undefined): number {
  const wall = opening?.wall ?? 'west';
  const inward = wall === 'north' || wall === 'east' ? -1 : 1;
  return opening?.swing === 'out' ? -inward : inward;
}
export function planDoorPath(width: number, opening: Opening | undefined): string {
  const span = width * 50;
  const hinge = opening?.hinge === 'right' ? span : 0;
  const closed = hinge === 0 ? span : 0;
  const direction = swingDirection(opening);
  const sweep = direction > 0 === (hinge === 0) ? 0 : 1;
  return `M0 ${String(hinge)}h${String(direction * span)} M0 ${String(closed)}A${String(span)} ${String(span)} 0 0 ${String(sweep)} ${String(direction * span)} ${String(hinge)}`;
}
