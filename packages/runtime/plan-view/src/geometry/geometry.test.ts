import { expect, it } from 'vitest';
import type { Element } from '@house/editor-state';
import type { Box } from '@house/project-model';
import { UNITS } from '../plan-camera';
import { clearBoxes } from './clear-box';
import { clearFloor, nearestSpot } from './clear-floor';
import { wallPath } from './wall-path';
import { thicknessAt, wallRuns } from './wall-runs';
const element = (over: Partial<Element>): Element => ({
  id: 'R1',
  name: 'Room',
  kind: 'room',
  x: 0,
  y: 0,
  width: 4,
  depth: 3,
  rotation: 0,
  material: 'stone',
  levelId: 'G',
  ...over,
});
const room = (id: string, x: number, width: number, thickness = 0.2): Element =>
  element({
    id,
    x,
    width,
    finishes: { interior: 'plaster', exterior: 'brick', thickness },
  });
/** Corner points of each wall piece, back in metres. */
function pieces(path: string): Box[] {
  return path
    .split('z')
    .filter(Boolean)
    .map((p) => {
      const n = [...p.matchAll(/-?[\d.]+/g)].map((m) => Number(m[0]) / UNITS);
      const xs = n.filter((_, i) => i % 2 === 0);
      const ys = n.filter((_, i) => i % 2 === 1);
      return {
        x: Math.min(...xs),
        y: Math.min(...ys),
        right: Math.max(...xs),
        bottom: Math.max(...ys),
      };
    });
}
const covers = (boxes: Box[], x: number, y: number): boolean =>
  boxes.some((b) => x >= b.x && x <= b.right && y >= b.y && y <= b.bottom);

it('draws walls at real thickness and fills outside corners', () => {
  const boxes = pieces(wallPath(wallRuns([room('A', 0, 4)]), true));
  expect(boxes).toHaveLength(4);
  for (const [x, y] of [
    [-0.09, -0.09],
    [4.09, -0.09],
    [4.09, 3.09],
    [-0.09, 3.09],
  ] as const)
    expect(covers(boxes, x, y)).toBe(true);
  expect(covers(boxes, 0.11, 0.11)).toBe(false);
  expect(covers(boxes, -0.11, 1)).toBe(false);
});
it('draws a shared wall once, as thick as the thicker room asks for', () => {
  const runs = wallRuns([room('A', 0, 4, 0.12), room('B', 4, 3, 0.3)]);
  const shared = runs.filter((r) => r.from.x === 4 && r.to.x === 4);
  expect(shared).toHaveLength(1);
  expect(shared[0]?.thickness).toBe(0.3);
});
it('stops a partition at the far face of the wall it meets', () => {
  const boxes = pieces(
    wallPath(wallRuns([room('A', 0, 4, 0.12), room('B', 4, 3, 0.12)]), true),
  );
  expect(Math.min(...boxes.map((b) => b.y))).toBeCloseTo(-0.06);
  expect(Math.max(...boxes.map((b) => b.bottom))).toBeCloseTo(3.06);
});
type Opening = NonNullable<Element['opening']>;
const opening = (kind: 'door' | 'window', width: number, at: Partial<Opening>): Element =>
  element({
    id: kind,
    kind,
    width,
    depth: 0.12,
    opening: {
      roomId: 'A',
      wall: 'north',
      offset: 1,
      height: 2.1,
      hinge: 'left',
      swing: 'in',
      ...at,
    },
  });
it('leaves doorways open', () => {
  const door = opening('door', 0.9, {});
  const boxes = pieces(wallPath(wallRuns([room('A', 0, 4), door]), true));
  expect(covers(boxes, 1.45, 0)).toBe(false);
  expect(covers(boxes, 0.5, 0)).toBe(true);
});
it('shows a window sill as a low wall of the same thickness', () => {
  const window = opening('window', 1.2, { wall: 'south', height: 1.2, sill: 0.9 });
  const runs = wallRuns([room('A', 0, 4), window]);
  const low = pieces(wallPath(runs, false));
  expect(covers(pieces(wallPath(runs, true)), 1.6, 3)).toBe(false);
  expect(low).toHaveLength(1);
  expect(covers(low, 1.6, 3)).toBe(true);
  expect(thicknessAt(runs, { x: 1.6, y: 3 })).toBe(0.2);
});
it('finds the largest clear rectangles around an obstacle', () => {
  const area = { x: 0, y: 0, right: 4, bottom: 3 };
  const boxes = clearBoxes(area, 0.5, (x, y) => x < 2 && y < 2);
  const areas = boxes.map((b) => (b.right - b.x) * (b.bottom - b.y));
  expect(Math.max(...areas)).toBeCloseTo(6);
  for (const b of boxes) expect(b.x < 2 && b.y < 2).toBe(false);
});
const text = { width: 1.2, height: 0.6 };
it('writes beside the furniture, as near the middle as it can', () => {
  const living = element({ width: 5, depth: 4 });
  const table = element({
    id: 'F1',
    kind: 'furniture',
    x: 2.5,
    y: 1.8,
    width: 2.4,
    depth: 1.4,
  });
  const { open } = clearFloor(living, [living, table]);
  const at = nearestSpot({ x: 0, y: 0, right: 5, bottom: 4 }, open, text);
  expect(at?.x).toBeCloseTo(2.5);
  expect((at?.y ?? 0) - text.height / 2).toBeGreaterThanOrEqual(2.5);
});
it('keeps clear of a door swing, but remembers the floor without it', () => {
  const hall = element({ width: 2, depth: 2 });
  const door = opening('door', 0.9, { roomId: 'R1', wall: 'west', offset: 0 });
  const { open, furnished } = clearFloor(hall, [hall, door]);
  const bounds = { x: 0, y: 0, right: 2, bottom: 2 };
  expect(nearestSpot(bounds, open, text)?.y).toBeGreaterThan(1.2);
  expect(nearestSpot(bounds, furnished, text)?.y).toBeCloseTo(1);
});
it('keeps the name in the middle of a room turned by a quarter', () => {
  const turned = element({ x: 3, rotation: 90 });
  const { open } = clearFloor(turned, [turned]);
  const at = nearestSpot({ x: 0, y: 0, right: 3, bottom: 4 }, open, text);
  expect(at?.x).toBeCloseTo(1.5);
  expect(at?.y).toBeCloseTo(2);
});
