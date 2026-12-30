import { expect, it } from 'vitest';
import { defaultBuilding, referenceVilla } from '@house/project-model';
import type { Element } from '@house/editor-state';
import { wallRuns } from '../geometry/wall-runs';
import type { Floor } from '../figures/element-figures';
import { fits } from '../figures/apply-figure';
import { canTurn, quarterTurn } from './quarter-turn';
import { moveBy, stepBy } from './snap';
import type { Placement } from './snap';
import { freeOffset, slideOpening } from './slide-opening';
const file = referenceVilla('Villa');
const elements = file.elements.filter((e) => (e.levelId ?? 'G') === 'G');
const floor: Floor = { elements, runs: wallRuns(elements), building: file.building };
const get = (id: string): Element => {
  const e = elements.find((o) => o.id === id);
  if (!e) throw new Error(`No element ${id}`);
  return e;
};
/** The villa at 100% is drawn at about 44 pixels per metre. */
const move = (id: string, x: number, y: number, free = false): Placement => {
  const e = get(id);
  const slide = e.opening ? slideOpening : moveBy;
  return slide(e, { x, y }, { floor, scale: 44, free });
};

it('moves in steps of 0.10 m where nothing pulls', () => {
  expect(move('I5', 0.33, 0.27).next).toMatchObject({ x: 5.5, y: 13.7 });
});
it('moves to the millimetre when asked for free movement, without guides', () => {
  const { next, guides } = move('I5', 0.0204, 0.27, true);
  expect(next).toMatchObject({ x: 5.22, y: 13.67 });
  expect(guides).toEqual([]);
});
it('stands a bed with its back against the wall when it comes close', () => {
  const { next } = move('I5', 0, -1.02);
  expect(next.y - next.depth / 2).toBeCloseTo(11.08);
  expect(move('I5', 0, -0.9).next.y).toBeCloseTo(12.5);
});
it('shows a guide where the bed stands in the middle of its room', () => {
  expect(move('I5', 0.04, 0.27)).toMatchObject({
    next: { x: 5.2 },
    guides: [{ from: { x: 5.2, y: 11 }, to: { x: 5.2, y: 15.8 } }],
  });
  expect(move('I5', 0.4, 0.27).guides).toEqual([]);
});
it('moves a room to the edge of a house that was measured in feet', () => {
  const [x, y] = [3.3 * 0.3048, 6.6 * 0.3048];
  const room: Element = { ...get('G2'), x: x + 1, y: y + 1, width: 3, depth: 3 };
  const building = defaultBuilding();
  building.plot = { ...building.plot, left: x, front: y };
  building.footprint = { x, y, width: 9, depth: 9, rotation: 0 };
  const house: Floor = { elements: [room], runs: [], building };
  const { next } = moveBy(
    room,
    { x: -0.95, y: -0.95 },
    { floor: house, scale: 44, free: false },
  );
  expect(next.x).toBeCloseTo(x, 3);
  expect(fits(next, [room], building)).toBe(true);
});
it('slides a door along its wall and stops at the end', () => {
  expect(move('D4', 0.4, 0.98).next).toMatchObject({ x: 7.4, opening: { offset: 1.1 } });
  expect(move('D4', 0, -9).next.opening?.offset).toBe(0);
  expect(move('D4', 0, 9).next.opening?.offset).toBeCloseTo(3.9);
});
it('slides a door around the corner, but never onto another door', () => {
  const { next } = move('D4', -2.6, 4.3);
  const other = get('D3');
  expect(next.opening).toMatchObject({ wall: 'south', roomId: 'G2' });
  expect(next.opening?.offset).toBeGreaterThanOrEqual(
    (other.opening?.offset ?? 0) + other.width,
  );
  expect(fits(next, file.elements, file.building)).toBe(true);
});
it('leads a door to the room behind the wall where it stands now', () => {
  expect(get('D4').opening?.destinationId).toBe('GL');
  expect(move('D4', -1.6, 4.3).next.opening?.destinationId).not.toBe('GL');
});
it('keeps to the wall that has room for the opening', () => {
  // One window takes nearly all of the north wall of this bedroom.
  expect(move('D4', -2.3, -1).next.opening?.wall).toBe('east');
});
it('finds the free place on a wall that is closest', () => {
  const wall = { length: 5, taken: [{ offset: 1, width: 2 }] };
  expect(freeOffset(0.4, 0.9, wall)).toBeCloseTo(0.1);
  expect(freeOffset(2.8, 0.9, wall)).toBe(3);
  expect(freeOffset(9, 0.9, wall)).toBeCloseTo(4.1);
  expect(freeOffset(0, 2.5, wall)).toBeUndefined();
});
it('takes a small step with every element, except at the edge of the plot', () => {
  const broken = elements
    .filter((e) => !e.wallBindings)
    .map((e) => move(e.id, 0.11, 0.06).next)
    .filter((next) => next !== get(next.id))
    .filter((next) => !fits(next, file.elements, file.building))
    .map((e) => e.id);
  expect(broken).toEqual(['S11', 'S12']);
});
it('takes exact steps with the arrow keys, and goes along the wall with a door', () => {
  expect(stepBy(get('I5'), { x: 0.1, y: 0 }, floor)).toMatchObject({ x: 5.3, y: 13.4 });
  const down = stepBy(get('D4'), { x: 0, y: 0.1 }, floor);
  expect(down.opening).toMatchObject({ wall: 'east', offset: 0.25 });
  expect(stepBy(down, { x: 0.1, y: 0 }, floor).opening?.offset).toBe(0.25);
});
it('turns furniture and stairs about their middle, and nothing that belongs to a wall', () => {
  expect(quarterTurn(get('I5'))).toMatchObject({ x: 5.2, y: 13.4, rotation: 90 });
  const stairs = quarterTurn(get('ST-GF'));
  // 1.25 × 4.30 m from the corner (15.5, 17.7), so the middle is (16.125, 19.85).
  expect(stairs).toMatchObject({ x: 18.275, y: 19.225, rotation: 90 });
  let e = get('ST-GF');
  for (let i = 0; i < 4; i++) e = quarterTurn(e);
  expect(e).toEqual(get('ST-GF'));
  expect(['G2', 'D4', 'window-G2-west'].map((id) => canTurn(get(id)))).not.toContain(
    true,
  );
});
