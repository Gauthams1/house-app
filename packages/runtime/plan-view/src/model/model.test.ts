import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { expect, it } from 'vitest';
import type { Element } from '@house/editor-state';
import { referenceVilla } from '@house/project-model';
import { HouseModel } from './HouseModel';
import type { HouseModelProps } from './HouseModel';
import { houseScene, modelSize } from './house-scene';
import { paintOrder } from './paint-order';
import type { Footprint } from './paint-order';
import { project } from './projection';
import { storeys } from './storeys';
const villa = referenceVilla('Villa');
const { elements, building } = villa;
const sofa: Element = {
  id: 'X1',
  name: 'Sofa',
  kind: 'furniture',
  x: 11,
  y: 13,
  width: 1.7,
  depth: 1.7,
  rotation: 0,
  material: 'stone',
};
const render = (props: Partial<HouseModelProps> = {}): string =>
  renderToStaticMarkup(createElement(HouseModel, { elements, building, ...props }));
const area = (
  x: number,
  y: number,
  right: number,
  bottom: number,
): { footprint: Footprint } => ({
  footprint: { x, y, right, bottom },
});

it('looks from the south-west: south and west come forward, height goes up', () => {
  const centre = project({ x: 5, y: 5 }, 0);
  expect(project({ x: 5, y: 6 }, 0).y).toBeGreaterThan(centre.y);
  expect(project({ x: 4, y: 5 }, 0).y).toBeGreaterThan(centre.y);
  expect(project({ x: 5, y: 5 }, 1)).toEqual({ x: centre.x, y: centre.y - 1 });
});

it('paints what stands in front last', () => {
  const [back, middle, front] = [area(4, 0, 5, 1), area(2, 2, 3, 3), area(0, 4, 1, 5)];
  expect(paintOrder([front, back, middle])).toEqual([back, middle, front]);
});
it('orders a long wall against the things beside it', () => {
  const wall = area(0, 4, 10, 4.2);
  const [behind, before] = [area(1, 2, 2, 3), area(8, 5, 9, 6)];
  expect(paintOrder([before, wall, behind])).toEqual([behind, wall, before]);
});
it('keeps every thing when some overlap', () => {
  const heap = [area(0, 0, 2, 2), area(1, 1, 3, 3), area(0, 1, 3, 2)];
  expect(paintOrder(heap)).toHaveLength(3);
});

it('stacks all floors, lowest first', () => {
  const levels = storeys(elements, building, {});
  expect(levels.map((l) => l.id)).toEqual(['B1', 'G', 'L1']);
  expect(levels.map((l) => l.base)).toEqual([0, 1.6, 3.2]);
});
it('opens a gap between floors and shows only the floors asked for', () => {
  const levels = storeys(elements, building, { floors: ['G', 'L1'], gap: 3 });
  expect(levels.map((l) => [l.id, l.base])).toEqual([
    ['G', 0],
    ['L1', 4.6],
  ]);
});
it('leaves basements in the ground when the house stands on its plot', () => {
  const levels = storeys(elements, building, { site: true });
  expect(levels.map((l) => l.id)).toEqual(['G', 'L1']);
});
it('keeps the doors and windows of all four sides without the plot', () => {
  const ids = new Set(elements.filter((e) => e.opening).map((e) => e.id));
  const openings = (site: boolean): string[] => {
    const floors = storeys(elements, building, { site, floors: ['G', 'L1'] });
    const shown = floors.flatMap((l) => l.pieces).map((p) => p.id ?? '');
    return shown.filter((id) => ids.has(id)).sort();
  };
  expect(openings(false)).toEqual(openings(true));
});
it('leaves the garden behind when the house is shown alone', () => {
  const agave = { ...sofa, id: 'P1', assetId: 'LAND-AGAVE-001', levelId: 'G' };
  const terrace = { ...agave, x: 11, y: 9.5 };
  const indoors = { ...agave, id: 'P2', x: 11, y: 13 };
  const shown = storeys([...elements, terrace, indoors], building, {})
    .flatMap((l) => l.pieces)
    .map((p) => p.id);
  expect(shown).toContain('P2');
  expect(shown).not.toContain('P1');
});
it('stands every piece of furniture up', () => {
  const shown = storeys(elements, building, { site: true })
    .flatMap((l) => l.pieces)
    .map((p) => p.id);
  const furniture = elements.filter((e) => e.kind === 'furniture' && e.levelId !== 'B1');
  expect(shown).toEqual(expect.arrayContaining(furniture.map((e) => e.id)));
});

const inside = (site: boolean): boolean => {
  const scene = houseScene(elements, building, { site });
  const [left, top, width, height] = scene.viewBox;
  const corners = scene.storeys.flatMap(({ base, rooms }) =>
    rooms.map((r) => project({ x: r.x, y: r.y }, base + 1.2)),
  );
  return corners.every(
    (p) => p.x >= left && p.y >= top && p.x <= left + width && p.y <= top + height,
  );
};
it('frames the whole house, alone and on its plot', () => {
  expect(inside(false)).toBe(true);
  expect(inside(true)).toBe(true);
});
it('paints planting in front of the house after its upper floors', () => {
  const { front, storeys: levels } = houseScene(elements, building, { site: true });
  expect(front.length).toBeGreaterThan(0);
  const beside = elements.filter(
    (e) => e.architecture?.type === 'planting' && e.x < 2 && e.y > 8,
  );
  expect(front.map((p) => p.id)).toEqual(expect.arrayContaining(beside.map((e) => e.id)));
  expect(levels[0]?.pieces.some((p) => front.includes(p))).toBe(false);
});

it('draws with real numbers', () => {
  for (const site of [false, true]) {
    expect(render({ site, detailed: true })).not.toMatch(/NaN|undefined|Infinity/);
  }
});
it('marks the current floor and the selected element in blue', () => {
  expect(render()).not.toContain('of-foam');
  expect(render({ current: 'G' })).toContain('of-foam');
  expect(render({ elements: [...elements, sofa], selected: 'X1' })).toContain('of-foam');
});
it('is sized in em, so equal font sizes compare', () => {
  const wide = (html: string): number => Number(/width:([\d.]+)em/.exec(html)?.[1]);
  expect(wide(render({ site: true }))).toBeGreaterThan(wide(render()));
});
it('knows its size without being drawn, to choose one scale for several models', () => {
  for (const site of [false, true]) {
    const [, , width, height] = houseScene(elements, building, { site }).viewBox;
    expect(modelSize(elements, building, { site })).toEqual({ width, height });
  }
  const lifted = modelSize(elements, building, { gap: 2 });
  expect(lifted.height - modelSize(elements, building).height).toBeCloseTo(4);
});
it('numbers its floors from the lowest, so a stylesheet can lift them', () => {
  expect(render().match(/--storey:\d/g)).toEqual([
    '--storey:0',
    '--storey:1',
    '--storey:2',
  ]);
});
it('draws a project without a building or anything in it', () => {
  const room: Element = {
    id: 'R1',
    name: 'Studio',
    kind: 'room',
    x: 0,
    y: 0,
    width: 4,
    depth: 5,
    rotation: 0,
    material: 'oak',
  };
  expect(render({ elements: [room], building: undefined })).toContain('model-cut');
  expect(render({ elements: [], building: undefined })).not.toMatch(/NaN|Infinity/);
});
