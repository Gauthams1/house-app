import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { parseProject } from './project-file';
import { circulationMetrics } from './building/building-placement';
import { hasOutsideRoute } from './access-graph';
const fixture = new URL('./examples/test-mcp.house.json', import.meta.url);
it('preserves exact cent areas and explicit basement/three-floor ownership', (): void => {
  const file = parseProject(readFileSync(fixture, 'utf8'));
  expect(file.name).toBe('4-floor house with garage');
  expect(file.building?.plot.width).toBe(31);
  expect((file.building?.plot.depth ?? 0) * 31).toBeCloseTo(1011.7141056, 8);
  expect((file.building?.footprint.depth ?? 0) * 20).toBeCloseTo(404.68564224, 8);
  expect(file.building?.levels.map((l): number => l.elevation)).toEqual([0, 3, 6, -3]);
});
it('connects every adjacent floor and provides an entrance', (): void => {
  const file = parseProject(readFileSync(fixture, 'utf8'));
  const stairs = file.elements.filter((e): boolean => e.kind === 'stair');
  expect(
    stairs.map((s): string => `${s.circulation?.from ?? ''}:${s.circulation?.to ?? ''}`),
  ).toEqual(['B1:G', 'G:L1', 'L1:L2']);
  expect(stairs.every((s): boolean => circulationMetrics(s, file).rise === 3)).toBe(true);
  const entrance = file.elements.find(
    (e): boolean => e.kind === 'room' && e.levelId === 'G',
  );
  expect(hasOutsideRoute(entrance?.id ?? '', file.elements)).toBe(true);
});
it('contains three cars and glass on every top-floor room exterior', (): void => {
  const file = parseProject(readFileSync(fixture, 'utf8'));
  const rooms = file.elements.filter(
    (e): boolean => e.kind === 'room' && e.levelId === 'L2',
  );
  expect(rooms).toHaveLength(4);
  expect(rooms.every((e): boolean => e.finishes?.exterior === 'glass')).toBe(true);
  const cars = file.elements.filter(
    (e): boolean => e.assetId?.startsWith('CAR-') ?? false,
  );
  expect(new Set(cars.map((e) => e.assetId)).size).toBe(3);
});
it.each(['two-floor-starter', 'basement-connections', 'glass-pavilion'])(
  'validates the additional %s example',
  (name): void => {
    const path = new URL(`./examples/${name}.house.json`, import.meta.url);
    expect(parseProject(readFileSync(path, 'utf8')).building).toBeDefined();
  },
);
