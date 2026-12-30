import { expect, it } from 'vitest';
import { defaultPreferences } from '@house/project-model';
import type { Element, Preferences, ProjectFile } from '@house/editor-state';
import type { Box } from '@house/project-model';
import { drawSheet } from './draw-sheet';
import { shownFloor } from './floor-content';
import { drawingArea, layOut } from './paper';
const box = (x: number, y: number, right: number, bottom: number): Box => ({
  x,
  y,
  right,
  bottom,
});
const element = (over: Partial<Element>): Element => ({
  id: 'R1',
  name: 'Room',
  kind: 'room',
  x: 0,
  y: 0,
  width: 4,
  depth: 3,
  rotation: 0,
  material: 'timber',
  ...over,
});
/** Rooms side by side, row under row, given by their widths. */
function roomsOf(...rows: number[][]): Element[] {
  const rooms: Element[] = [];
  for (const [row, widths] of rows.entries()) {
    let x = 0;
    for (const width of widths) {
      const id = `R${String(rooms.length)}`;
      rooms.push(element({ id, x, y: row * 3, width }));
      x += width;
    }
  }
  return rooms;
}
const file = (elements: Element[]): ProjectFile => ({ version: 1, name: 'T', elements });
const layerOf = (
  elements: Element[],
  id: string,
  over: Partial<Preferences> = {},
): string => {
  const preferences = { ...defaultPreferences, ...over };
  const { svg } = drawSheet({ file: file(elements), preferences });
  return new RegExp(`<g id="${id}">(.*?)</g>`).exec(svg)?.[1] ?? '';
};
const textsIn = (marks: string): string[] =>
  [...marks.matchAll(/>([^<]+)<\/text>/g)].map(([, text = '']) => text);

it('leaves the garden out when only the house fits at the wanted scale', () => {
  const extent = { house: box(10, 10, 26, 22), all: box(0, 0, 40, 40) };
  expect(layOut(extent, 'A3', 100)).toMatchObject({ scale: 100, garden: false });
  expect(layOut(extent, 'A3', 200)).toMatchObject({ scale: 200, garden: true });
});
it('moves the drawing off the middle rather than over the frame', () => {
  // The house stands in the corner of a plot that just fits.
  const plot = box(0, 0, 60, 50);
  const extent = { house: box(2, 2, 12, 10), all: plot };
  const { paper, garden } = layOut(extent, 'A3', 200);
  const area = drawingArea('A3');
  expect(garden).toBe(true);
  expect(paper.x).toBeGreaterThanOrEqual(area.x);
  expect(paper.x + plot.right * paper.scale).toBeLessThanOrEqual(area.right);
  expect(paper.y + plot.bottom * paper.scale).toBeLessThanOrEqual(area.bottom);
});
it('finds a scale even for an estate', () => {
  const estate = box(0, 0, 900, 700);
  expect(layOut({ house: estate, all: estate }, 'A4', 50).scale).toBe(5000);
});
it('shows the floor asked for, else the one all elements are on', () => {
  const level = { kind: 'floor', elevation: 0, height: 3 } as const;
  const levels = ['G', 'L1', 'L2'].map((id) => ({ ...level, id, name: id }));
  const house = {
    ...file([element({ levelId: 'L1' })]),
    building: { plot: { width: 20, depth: 20, north: 0, streetWidth: 6 }, levels },
  } as unknown as ProjectFile;
  expect(shownFloor(house, 'L2')).toBe('L2');
  expect(shownFloor(house, undefined)).toBe('L1');
  expect(shownFloor(house, 'gone')).toBe('G');
  expect(shownFloor({ ...house, elements: [] }, undefined)).toBe('G');
});

it('measures rooms and the whole house, north and west', () => {
  const figures = textsIn(layerOf(roomsOf([4, 5], [4, 5]), 'dimensions'));
  expect(figures).toEqual(['4.00', '5.00', '9.00', '3.00', '3.00', '6.00']);
});
it('measures the south side too when it is divided in another way', () => {
  const figures = textsIn(layerOf(roomsOf([4, 5], [6, 3]), 'dimensions'));
  expect(figures.slice(-2)).toEqual(['6.00', '3.00']);
  expect(figures).toHaveLength(8);
});
it('gives figures of narrow rooms a place of their own', () => {
  const widths = [4, 1, 1.1, 1, 3, 0.9, 2];
  const marks = layerOf(roomsOf(widths), 'dimensions', { sheet: 'A4', scale: '200' });
  for (const width of widths) expect(textsIn(marks)).toContain(width.toFixed(2));
  const figures = [
    ...marks.matchAll(/<text x="([\d.]+)" y="([\d.]+)"[^>]*fill="#000">([\d.]+)</g),
  ].map(([, x, y, text = '']) => ({
    x: Number(x),
    y: Number(y),
    end: Number(x) + text.length * 1.4,
  }));
  // Row by row and from left to right, each begins after the one before it has ended.
  figures.sort((a, b) => a.y - b.y || a.x - b.x);
  const over = figures.filter((f, i) => {
    const before = figures[i - 1];
    return before?.y === f.y && before.end > f.x;
  });
  expect(over).toEqual([]);
});

it('cuts through every fin of a timber screen, and once through a stone one', () => {
  const screen = {
    id: 'S1',
    kind: 'component',
    width: 0.2,
    depth: 1.86,
    height: 2.9,
    architecture: { type: 'screen', offset: 0, anchor: 'building' },
  } as const;
  const cuts = (material: string): number =>
    layerOf([element({}), element({ ...screen, material })], 'columns').split('<path')
      .length - 1;
  expect(cuts('timber')).toBe(11);
  expect(cuts('MAT-003')).toBe(1);
});
