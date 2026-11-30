import { expect, it } from 'vitest';
import { scatterPoints } from './scatter';
import type { Point, Rect, ScatterInput } from './scatter';

const footprint: Rect = { x: 2, y: 2, width: 16, depth: 12 };
const base: ScatterInput = {
  area: { x: 0, y: 0, width: 24, depth: 20 },
  plot: { width: 24, depth: 20 },
  exclude: [footprint],
  existing: [],
  count: 30,
  seed: 7,
  spacing: 1.5,
  half: { x: 0.35, y: 0.33 },
};
const gap = (a: Point, b: Point): number => Math.hypot(a.x - b.x, a.y - b.y);

it('is deterministic per seed and differs between seeds', (): void => {
  expect(scatterPoints(base)).toEqual(scatterPoints(base));
  expect(scatterPoints({ ...base, seed: 8 })).not.toEqual(scatterPoints(base));
});

it('places the requested count when the region has room', (): void => {
  expect(scatterPoints(base)).toHaveLength(30);
});

it('keeps the minimum spacing, also from existing plants', (): void => {
  const existing = [{ x: 1, y: 1 }];
  const points = scatterPoints({ ...base, existing });
  const all = [...existing, ...points];
  for (const [i, a] of all.entries())
    for (const b of all.slice(i + 1)) expect(gap(a, b)).toBeGreaterThanOrEqual(1.5);
});

it('keeps every whole plant inside the plot', (): void => {
  const points = scatterPoints({ ...base, exclude: [], half: { x: 1.5, y: 1.4 } });
  for (const p of points) {
    expect(p.x - 1.5).toBeGreaterThanOrEqual(0);
    expect(p.x + 1.5).toBeLessThanOrEqual(24);
    expect(p.y - 1.4).toBeGreaterThanOrEqual(0);
    expect(p.y + 1.4).toBeLessThanOrEqual(20);
  }
});

it('clamps a user rectangle that sticks out of the plot', (): void => {
  const area = { x: 20, y: 16, width: 30, depth: 30 };
  const points = scatterPoints({ ...base, area, exclude: [] });
  expect(points.length).toBeGreaterThan(0);
  for (const p of points) {
    expect(p.x).toBeGreaterThanOrEqual(20);
    expect(p.y).toBeGreaterThanOrEqual(16);
    expect(p.x).toBeLessThanOrEqual(24);
  }
});

it('never overlaps the building footprint', (): void => {
  for (const p of scatterPoints(base)) {
    const inside =
      p.x + 0.35 > footprint.x &&
      p.x - 0.35 < footprint.x + footprint.width &&
      p.y + 0.33 > footprint.y &&
      p.y - 0.33 < footprint.y + footprint.depth;
    expect(inside).toBe(false);
  }
});

it('returns fewer points when spacing leaves no room, and none for empty regions', (): void => {
  const crowded = scatterPoints({ ...base, spacing: 30, exclude: [] });
  expect(crowded).toHaveLength(1);
  const tiny = { ...base, area: { x: 5, y: 5, width: 0.2, depth: 0.2 } };
  expect(scatterPoints(tiny)).toEqual([]);
});
