import { expect, it } from 'vitest';
import { assetCatalog, buildingIssues } from '@house/project-model';
import type { ModelElement } from '@house/project-model';
import { hendersonResidence } from './index';

const file = hendersonResidence('Henderson Residence');

it('builds a valid, deterministic Henderson Residence project', (): void => {
  expect(JSON.stringify(hendersonResidence('Henderson Residence'))).toBe(
    JSON.stringify(file),
  );
  expect(file.building?.levels.map((l): string => l.id)).toEqual(['G', 'L1']);
  expect(file.building?.levels[1]?.elevation).toBe(3.92);
});
it('models rooms on both levels with hosted openings and a connecting stair', (): void => {
  const rooms = file.elements.filter((e): boolean => e.kind === 'room');
  expect(rooms.filter((r): boolean => r.levelId === 'G')).toHaveLength(9);
  expect(rooms.filter((r): boolean => r.levelId === 'L1')).toHaveLength(5);
  expect(file.elements.filter((e): boolean => e.kind === 'door').length).toBeGreaterThan(
    10,
  );
  const stair = file.elements.find((e): boolean => e.kind === 'stair');
  expect(stair?.circulation).toMatchObject({ from: 'G', to: 'L1' });
});
it('places only catalogued vegetation, all inside the plot', (): void => {
  const plants = file.elements.filter(
    (e): boolean => e.assetId?.startsWith('LAND-') ?? false,
  );
  expect(plants.length).toBeGreaterThanOrEqual(30);
  const plot = file.building?.plot;
  for (const p of plants) {
    expect(assetCatalog.some((a): boolean => a.id === p.assetId)).toBe(true);
    expect(p.x - p.width / 2).toBeGreaterThanOrEqual(0);
    expect(p.x + p.width / 2).toBeLessThanOrEqual(plot?.width ?? 0);
    expect(p.y - p.depth / 2).toBeGreaterThanOrEqual(0);
  }
});
it('has no errors and only the standard stair advisories', (): void => {
  const issues = buildingIssues(file);
  expect(issues.filter((i): boolean => i.severity === 'error')).toEqual([]);
  expect(issues.map((i): string => i.code).sort()).toEqual([
    'design-review-required',
    'headroom',
  ]);
});
const covers = (slab: ModelElement, room: ModelElement): boolean =>
  slab.levelId === room.levelId &&
  slab.x < room.x + room.width &&
  room.x < slab.x + slab.width &&
  slab.y < room.y + room.depth &&
  room.y < slab.y + slab.depth;
it('has no slab that hides the floor of a room', (): void => {
  const raised = file.elements.filter(
    ({ architecture, height = 0 }): boolean =>
      architecture?.type === 'slab' && architecture.offset + height > 0,
  );
  for (const room of file.elements.filter((e): boolean => e.kind === 'room'))
    expect(raised.filter((slab): boolean => covers(slab, room))).toEqual([]);
});
it('stores desert ground and golden-hour lighting in the document', (): void => {
  expect(file.building?.site).toEqual({
    ground: 'desert',
    timeOfDay: 'golden',
    haze: 0.25,
  });
});
