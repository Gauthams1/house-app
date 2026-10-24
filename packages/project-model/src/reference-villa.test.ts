import { it, expect } from 'vitest';
import { referenceVilla } from './reference-villa';
import { projectFileSchema } from './project-file';
import { roomCollisions } from './building/building-spaces';
import { landingSupported } from './circulation-clearance';
import { applyBuildingCommand } from './building/building-commands';
import { hasOutsideRoute } from './access-graph';
import { validRelations } from './spatial-validation';
it('validates the adapted programme and roundtrips every component', () => {
  const file = referenceVilla('North Garden Villa');
  expect(projectFileSchema.parse(JSON.parse(JSON.stringify(file)))).toEqual(file);
  expect(roomCollisions(file.elements)).toEqual([]);
  expect(validRelations(file.elements)).toBe(true);
  expect(file.building?.levels.map((l) => l.elevation)).toEqual([-3.3, 0, 3.45]);
  expect(file.elements.filter((e) => e.assetId?.startsWith('CAR-'))).toHaveLength(3);
  expect(
    file.elements.filter((e) => e.circulation).every((e) => landingSupported(e, file)),
  ).toBe(true);
});
it('rejects invalid component bounds and void hosts without modifying input', () => {
  const file = referenceVilla('Study');
  const element = file.elements.find((e) => e.kind === 'void');
  if (!element) throw new Error('Missing void');
  const snapshot = JSON.stringify(file);
  expect(() =>
    applyBuildingCommand(file, {
      type: 'element',
      element: { ...element, roomId: 'missing' },
    }),
  ).toThrow();
  expect(() =>
    applyBuildingCommand(file, { type: 'element', element: { ...element, width: 30 } }),
  ).toThrow();
  expect(JSON.stringify(file)).toBe(snapshot);
});
it('deletes a hosted void with its slab room and remaps it on floor copy', () => {
  const file = referenceVilla('Study');
  const copied = applyBuildingCommand(file, { type: 'level-copy', id: 'L1' });
  const voids = copied.elements.filter((e) => e.kind === 'void');
  expect(voids).toHaveLength(2);
  expect(voids[0]?.roomId).not.toBe(voids[1]?.roomId);
  const deleted = applyBuildingCommand(file, { type: 'delete-element', id: 'FG' });
  expect(deleted.elements.some((e) => e.kind === 'void')).toBe(false);
});

it('all residential rooms reach the outside via doors and real floor links', () => {
  const f = referenceVilla('Access');
  expect(
    f.elements
      .filter((e) => e.kind === 'room' && !hasOutsideRoute(e.id, f.elements))
      .map((e) => e.name),
  ).toEqual([]);
});
