import { expect, it } from 'vitest';
import { drawnCorner, movedTo, resized, turnedTo } from './element-placement';
import type { ModelElement } from './element-schema';
import { elementCentre } from './room-contents';
const base = { name: 'X', y: 2, width: 2, depth: 1, rotation: 0, material: 'stone' };
const sofa: ModelElement = { ...base, id: 'F1', kind: 'furniture', x: 4, roomId: 'R1' };
const stair: ModelElement = { ...base, id: 'V1', kind: 'stair', x: 4 };
const rooms: ModelElement[] = [
  { ...base, id: 'R1', kind: 'room', x: 0, y: 0, width: 8, depth: 4 },
  { ...base, id: 'R2', kind: 'room', x: 8, y: 0, width: 8, depth: 4 },
];

it('reads the upper left corner of the drawn footprint for every kind', () => {
  expect(drawnCorner(sofa)).toEqual({ x: 3, y: 1.5 });
  expect(drawnCorner(stair)).toEqual({ x: 4, y: 2 });
  expect(drawnCorner({ ...sofa, rotation: 90 })).toEqual({ x: 3.5, y: 1 });
  expect(drawnCorner({ ...stair, rotation: 90 })).toEqual({ x: 3, y: 2 });
});

it('moves one side and leaves the other alone', () => {
  expect(movedTo(sofa, { x: 3.5 }, rooms)).toMatchObject({ x: 4.5, y: 2 });
  expect(drawnCorner(movedTo({ ...stair, rotation: 90 }, { y: 5 }, rooms))).toEqual({
    x: 3,
    y: 5,
  });
});

it('hands furniture over to the room it is moved to', () => {
  expect(movedTo(sofa, { x: 9 }, rooms).roomId).toBe('R2');
  expect(movedTo(sofa, { y: 20 }, rooms).roomId).toBeUndefined();
});

it('keeps the drawn corner when the size changes', () => {
  for (const e of [sofa, stair, { ...sofa, rotation: 90 }, { ...stair, rotation: 270 }]) {
    const next = resized(e, { width: 3.3 }, rooms);
    expect(next.width).toBe(3.3);
    expect(drawnCorner(next)).toEqual(drawnCorner(e));
  }
});

it('turns about the middle', () => {
  for (const e of [sofa, stair]) {
    const next = turnedTo(e, 90);
    expect(next.rotation).toBe(90);
    expect(elementCentre(next).x).toBeCloseTo(elementCentre(e).x);
    expect(elementCentre(next).y).toBeCloseTo(elementCentre(e).y);
  }
  expect(turnedTo(turnedTo(stair, 90), 0)).toEqual(stair);
});
