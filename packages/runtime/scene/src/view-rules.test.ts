import { expect, it } from 'vitest';
import type { Element } from '@house/editor-state';
import { villaState } from './meshes/large-building-fixture';
import type { BuildingView, SpatialViewState } from './scene-types';
import { arrives, floorLift, gardenIds, sectionAt, visibleInView } from './view-rules';
const views: BuildingView[] = [
  'exterior',
  'cutaway',
  'interior',
  'section',
  'site',
  'stacked',
  'active',
  'roof',
];
function seen(view: BuildingView, level = 'G'): Element[] {
  const state = villaState(view, level);
  return state.elements.filter((e) => visibleInView(e, state));
}
const over = (e: Element): boolean =>
  ['roof', 'canopy', 'parapet', 'solar'].includes(e.architecture?.type ?? '');
const lampUnderRoof = (e: Element): boolean =>
  e.architecture?.type === 'light' && e.architecture.offset > 2;
const room: Element = {
  id: 'R1',
  name: 'Room',
  kind: 'room',
  x: 0,
  y: 0,
  width: 4,
  depth: 4,
  rotation: 0,
  material: 'stone',
};
it('takes the roof and its lamps away where you look into the house', () => {
  for (const view of views) {
    const open = ['cutaway', 'interior', 'active'].includes(view);
    expect([view, seen(view).some(over)]).toEqual([view, !open]);
    if (open) expect(seen(view).filter(lampUnderRoof)).toEqual([]);
  }
});
it('shows the garden with the plot only', () => {
  const garden = gardenIds(villaState('exterior'));
  expect(garden.size).toBeGreaterThan(20);
  for (const view of views) {
    const shown = seen(view).filter((e) => garden.has(e.id)).length;
    expect([view, shown]).toEqual([
      view,
      view === 'exterior' || view === 'site' ? garden.size : 0,
    ]);
  }
});
it('shows one floor and the stairs that arrive on it', () => {
  for (const view of ['interior', 'active'] as const)
    for (const level of ['B1', 'G', 'L1']) {
      const state = villaState(view, level);
      const others = seen(view, level).filter((e) => (e.levelId ?? 'G') !== level);
      expect(others.every((e) => arrives(e, state))).toBe(true);
      expect(seen(view, level).some((e) => e.kind === 'room')).toBe(true);
    }
  expect(seen('active', 'L1').some((e) => e.circulation?.to === 'L1')).toBe(true);
});
it('shows everything of a project without a plot', () => {
  const state = { elements: [room], buildingView: 'active' } as unknown;
  expect(visibleInView(room, state as SpatialViewState)).toBe(true);
  expect(gardenIds(state as SpatialViewState).size).toBe(0);
});
it('cuts the section through the rooms, wherever they stand', () => {
  const villa = villaState('section');
  expect(sectionAt(villa)).toBe(11);
  const aside = { ...villa, elements: [{ ...room, x: 20 }] };
  expect(sectionAt(aside)).toBe(22);
  expect(sectionAt({ ...villa, elements: [] })).toBe(11);
});
it('stands the floors apart in Whole house, with the roof on top', () => {
  const state = villaState('stacked');
  const on = (levelId: string, type?: 'roof'): number =>
    floorLift(
      {
        ...room,
        levelId,
        ...(type && { architecture: { type, anchor: 'building', offset: 0 } }),
      },
      state,
    );
  const gap = on('L1');
  expect(gap).toBeGreaterThan(1.5);
  expect([on('B1'), on('G')]).toEqual([-gap, 0]);
  expect(on('L1', 'roof')).toBeCloseTo(gap * 2);
  expect(floorLift({ ...room, levelId: 'L1' }, villaState('exterior'))).toBe(0);
});
