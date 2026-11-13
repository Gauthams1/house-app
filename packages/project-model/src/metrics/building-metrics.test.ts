import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { defaultBuilding } from '../building/building-schema';
import { parseProject } from '../project-file';
import type { ProjectFile } from '../project-file';
import { SQUARE_METRES_PER_CENT, buildingMetrics } from './building-metrics';
const fixture = new URL('../examples/test-mcp.house.json', import.meta.url);
const load = (): ProjectFile => parseProject(readFileSync(fixture, 'utf8'));
it('derives the 25-cent plot, 10-cent footprint and 40 percent coverage', (): void => {
  const m = buildingMetrics(load());
  expect(m.plot?.areaM2).toBeCloseTo(1011.714, 3);
  expect(m.plot?.areaCents).toBeCloseTo(25, 3);
  expect(m.footprint?.areaM2).toBeCloseTo(404.686, 3);
  expect(m.footprint?.areaCents).toBeCloseTo(10, 3);
  expect(m.coverageRatio).toBeCloseTo(0.4, 4);
  expect(m.plot?.buildable.areaM2).toBeCloseTo(27 * (32.63593889032258 - 4), 3);
  expect(m.footprint?.insideBuildable).toBe(true);
  expect(SQUARE_METRES_PER_CENT).toBe(40.468564224);
});
it('keeps the basement separate from above-ground gross floor area', (): void => {
  const m = buildingMetrics(load());
  expect(m.levels.map((l): string => `${l.id}@${String(l.elevationM)}`)).toEqual([
    'B1@-3',
    'G@0',
    'L1@3',
    'L2@6',
  ]);
  expect(m.levels.every((l): boolean => l.roomCount === 4)).toBe(true);
  expect(m.levels.every((l): boolean => l.overlappingRoomPairs === 0)).toBe(true);
  expect(m.floorArea.basementM2).toBeCloseTo(404.686, 3);
  expect(m.floorArea.aboveGroundGrossM2).toBeCloseTo(3 * 404.686, 3);
  expect(m.floorArea.totalM2).toBeCloseTo(4 * 404.686, 3);
  expect([m.floorArea.aboveGroundLevels, m.floorArea.basementLevels]).toEqual([3, 1]);
  expect(m.grossAboveGroundToPlotRatio).toBeCloseTo(1.2, 4);
});
it('derives glazing from glass exterior finishes on the top floor only', (): void => {
  const g = buildingMetrics(load()).glazing;
  const byLevel = Object.fromEntries(
    g.levels.map((l): [string, number | null] => [l.levelId, l.ratio]),
  );
  expect(g.derived).toBe(true);
  expect(byLevel).toEqual({ G: 0, L1: 0, L2: 1, B1: 0 });
  expect(g.aboveGroundRatio).toBeCloseTo(1 / 3, 4);
  expect(
    g.levels.find((l): boolean => l.levelId === 'L2')?.externalWallAreaM2,
  ).toBeCloseTo(2 * (20 + 20.234282112) * 2.8, 3);
});
it('states its basis and what it does not evaluate', (): void => {
  const m = buildingMetrics(load());
  expect(m.basis.join(' ')).toContain('40.468564224');
  expect(m.basis.join(' ')).toContain('footprint.rotation');
  expect(m.notEvaluated.join(' ')).toMatch(/Structural/);
  expect(m.notEvaluated.join(' ')).toMatch(/Fire/);
  expect(m.notEvaluated.join(' ')).toMatch(/Zoning/);
});
it('does not mutate the project it measures', (): void => {
  const file = load();
  const before = JSON.stringify(file);
  buildingMetrics(file);
  expect(JSON.stringify(file)).toBe(before);
});
it('reports an empty building without rooms as zero area, not as an error', (): void => {
  const file: ProjectFile = {
    version: 1,
    name: 'Empty',
    elements: [],
    building: defaultBuilding(),
  };
  const m = buildingMetrics(file);
  expect(m.plot?.areaM2).toBe(480);
  expect(m.footprint?.areaM2).toBe(192);
  expect(m.coverageRatio).toBe(0.4);
  expect(m.levels).toHaveLength(1);
  expect(m.levels[0]?.roomAreaM2).toBe(0);
  expect(m.floorArea.aboveGroundGrossM2).toBe(0);
  expect(m.glazing.aboveGroundRatio).toBeNull();
});
it('returns nulls for a legacy project with no building or footprint', (): void => {
  const m = buildingMetrics({ version: 1, name: 'Legacy', elements: [] });
  expect(m.hasBuilding).toBe(false);
  expect([m.plot, m.footprint, m.coverageRatio]).toEqual([null, null, null]);
  expect(m.levels).toEqual([]);
  expect(m.floorArea.totalM2).toBe(0);
  expect(m.grossAboveGroundToPlotRatio).toBeNull();
  expect(m.glazing).toMatchObject({ derived: false, aboveGroundRatio: null });
  expect(m.notEvaluated.length).toBeGreaterThan(0);
});
it('counts windows on external walls', (): void => {
  const file = load();
  const window = {
    id: 'W1',
    name: 'Window',
    kind: 'window' as const,
    levelId: 'G',
    x: 0,
    y: 0,
    width: 1.2,
    depth: 0.12,
    rotation: 0,
    material: 'glass',
    opening: {
      roomId: 'R5',
      wall: 'north' as const,
      offset: 1,
      height: 1.2,
      sill: 0.9,
      hinge: 'left' as const,
      swing: 'in' as const,
    },
  };
  const g = buildingMetrics({ ...file, elements: [...file.elements, window] }).glazing;
  expect(g.levels.find((l): boolean => l.levelId === 'G')?.glazedAreaM2).toBeCloseTo(
    1.44,
    3,
  );
});
it('flags overlapping rooms instead of silently double counting', (): void => {
  const file = load();
  const room = file.elements.find((e): boolean => e.id === 'R5');
  if (!room) throw new Error('fixture room R5 missing');
  const copy = { ...room, id: 'R99', name: 'Overlap' };
  const m = buildingMetrics({ ...file, elements: [...file.elements, copy] });
  const ground = m.levels.find((l): boolean => l.id === 'G');
  expect(ground?.overlappingRoomPairs).toBe(1);
  expect(ground?.roomCount).toBe(5);
});
