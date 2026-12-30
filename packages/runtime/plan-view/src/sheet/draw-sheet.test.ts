import { expect, it } from 'vitest';
import {
  assetCatalog,
  componentTypes,
  defaultPreferences,
  isPlaceable,
  projectFileSchema,
  referenceVilla,
} from '@house/project-model';
import mcp from '@house/project-model/examples/test-mcp.house.json?raw';
import type { Element, Preferences, ProjectFile } from '@house/editor-state';
import { drawSheet } from './draw-sheet';
import type { DrawnSheet } from './draw-sheet';
import { SMALL } from './dimensions';
const villa = referenceVilla('Reference villa');
const tower = projectFileSchema.parse(JSON.parse(mcp));
const element = (over: Partial<Element>): Element => ({
  id: 'R1',
  name: 'Garden room',
  kind: 'room',
  x: 4,
  y: 5,
  width: 5,
  depth: 4,
  rotation: 0,
  material: 'timber',
  ...over,
});
const project = (...elements: Element[]): ProjectFile => ({
  version: 1,
  name: 'Garden room',
  elements,
});
const draw = (
  file: ProjectFile,
  over: Partial<Preferences> = {},
  level?: string,
): DrawnSheet =>
  drawSheet({
    file,
    level,
    preferences: { ...defaultPreferences, ...over },
    date: new Date(2026, 11, 30),
  });
const layer = (svg: string, id: string): string =>
  new RegExp(`<g id="${id}">(.*?)</g>`).exec(svg)?.[1] ?? '';
const numbers = (marks: string, name: string): number[] =>
  [...marks.matchAll(new RegExp(` ${name}="([^"]*)"`, 'g'))].map(([, n]) => Number(n));
/** Ends of all lines, in millimetres. The bulge of a curve does not count. */
function reach(marks: string): { x: number; y: number; right: number; bottom: number } {
  const paths = [...marks.matchAll(/ d="([^"]*)"/g)].map(([, d]) => `${d ?? ''}M`);
  const ends = [...paths.join('').matchAll(/(-?[\d.]+) (-?[\d.]+)(?=[MLAQz])/g)];
  const [xs, ys] = [ends.map(([, x]) => Number(x)), ends.map(([, , y]) => Number(y))];
  return {
    x: Math.min(...xs),
    y: Math.min(...ys),
    right: Math.max(...xs),
    bottom: Math.max(...ys),
  };
}

it.each([
  ['A3', 420, 297],
  ['A4', 297, 210],
] as const)('draws %s in millimetres', (sheet, width, height) => {
  const drawn = draw(project(element({})), { sheet });
  expect(drawn).toMatchObject({ sheet, width, height });
  expect(drawn.svg).toContain(
    `width="${String(width)}mm" height="${String(height)}mm" viewBox="0 0 ${String(width)} ${String(height)}"`,
  );
});
it.each(['50', '100', '200'] as const)('draws one metre at 1:%s exactly', (scale) => {
  const walls = reach(layer(draw(project(element({})), { scale }).svg, 'walls'));
  const metre = 1000 / Number(scale);
  // Walls are 0.12 m thick and stand on the lines between rooms.
  expect(walls.right - walls.x).toBeCloseTo(5.12 * metre, 2);
  expect(walls.bottom - walls.y).toBeCloseTo(4.12 * metre, 2);
  // In the middle of the space left of the title block.
  expect((walls.x + walls.right) / 2).toBeCloseTo(179, 1);
  expect((walls.y + walls.bottom) / 2).toBeCloseTo(148.5, 1);
});
it.each([
  ['A3', '50', 75, 'Drawn at 1:75 to fit A3'],
  ['A3', '100', 100, undefined],
  ['A4', '50', 125, 'Drawn at 1:125 to fit A4'],
  ['A4', '200', 200, undefined],
] as const)('fits the villa on %s when 1:%s is asked for', (sheet, scale, used, note) => {
  const drawn = draw(villa, { sheet, scale }, 'G');
  expect(drawn).toMatchObject({ scale: used, note });
  expect(layer(drawn.svg, 'title-block')).toContain(`>1:${String(used)}</text>`);
  const walls = reach(layer(drawn.svg, 'walls'));
  expect(walls.right - walls.x).toBeCloseTo((16.16 * 1000) / used, 1);
});
it('gives every floor of a house the same scale and place', () => {
  const columns = ['B1', 'G', 'L1'].map((level) => {
    const { svg, scale } = draw(villa, { scale: '50' }, level);
    const { x, bottom } = reach(layer(svg, 'walls'));
    return [scale, x, bottom];
  });
  expect(columns[1]).toEqual(columns[0]);
  expect(columns[2]).toEqual(columns[0]);
});
it('shows the garden and the plot only when all of it fits', () => {
  const [near, far] = [draw(villa, {}, 'G'), draw(villa, { scale: '200' }, 'G')];
  expect(layer(near.svg, 'plot') + layer(near.svg, 'garden')).not.toContain(
    '9 1.2 1 1.2',
  );
  expect(layer(far.svg, 'plot')).toContain('stroke-dasharray="9 1.2 1 1.2"');
  // The house itself is complete either way, with the windows on all four sides.
  const windows = villa.elements.filter((e) => e.kind === 'window' && e.levelId === 'G');
  for (const { svg } of [near, far])
    expect(numbers(layer(svg, 'openings'), 'stroke-width').length).toBeGreaterThanOrEqual(
      windows.length * 2,
    );
});

type Case = [string, string, Preferences['sheet'], Preferences['scale'], ProjectFile];
function sheetsOf(file: ProjectFile): Case[] {
  const all: Case[] = [];
  for (const { id } of file.building?.levels ?? [])
    for (const sheet of ['A3', 'A4'] as const)
      for (const scale of ['50', '100', '200'] as const)
        all.push([file.name, id, sheet, scale, file]);
  return all;
}
it.each([villa, tower].flatMap(sheetsOf))(
  'makes a clean file of %s, %s, on %s at 1:%s',
  (...sheet) => {
    const [, level, paper, scale, file] = sheet;
    const { svg, width, height } = draw(file, { sheet: paper, scale }, level);
    // Nothing that depends on a browser: a drawing program has to read it as well.
    expect(svg).not.toMatch(/NaN|Infinity|undefined|null/);
    expect(svg).not.toMatch(/class=|style|var\(|url\(|href|<(script|defs|pattern|use)\b/);
    const colours = [...svg.matchAll(/ (?:fill|stroke)="([^"]*)"/g)].map(([, c]) => c);
    expect(new Set(colours)).toEqual(new Set(['#000', '#fff', 'none']));
    expect(Math.min(...numbers(svg, 'font-size'))).toBeGreaterThanOrEqual(SMALL);
    // All of it lies inside the frame, 10 mm from the edge of the paper.
    const { x, y, right, bottom } = reach(svg);
    expect([x, y, right, bottom]).toEqual([10, 10, width - 10, height - 10]);
  },
);
it('stops the joints of a floor at the things that stand on it', () => {
  const table = {
    id: 'F1',
    kind: 'furniture',
    x: 6,
    y: 7,
    width: 2,
    depth: 1.5,
  } as const;
  const preferences = { showLabels: false };
  const { svg } = draw(project(element({}), element(table)), preferences);
  const top = reach(layer(svg, 'furniture'));
  const joints = [
    ...layer(svg, 'floors').matchAll(/M([\d.]+) ([\d.]+)L([\d.]+) ([\d.]+)/g),
  ].map(([, ...ends]) => ends.map(Number));
  const under = joints.filter(([x = 0, y = 0, right = 0, bottom = 0]) => {
    const middle = { x: (x + right) / 2, y: (y + bottom) / 2 };
    const across = middle.x > top.x + 0.01 && middle.x < top.right - 0.01;
    return across && middle.y > top.y + 0.01 && middle.y < top.bottom - 0.01;
  });
  expect(joints.length).toBeGreaterThan(20);
  expect(under).toEqual([]);
});
it('leaves joints out where they would print as a grey patch', () => {
  const floor = (scale: Preferences['scale']): string =>
    layer(draw(project(element({})), { scale }).svg, 'floors');
  expect(floor('100')).toContain('stroke-width');
  expect(floor('200')).not.toContain('stroke-width');
});
it('draws every kind of object without a page', () => {
  const placed = { x: 5, y: 6, width: 1, depth: 1.2 };
  const things = [
    ...assetCatalog
      .filter((a) => isPlaceable(a))
      .map((a) => ({ kind: 'furniture', assetId: a.id, name: a.name }) as const),
    ...componentTypes.map(
      (type) =>
        ({
          kind: 'component',
          architecture: { type, offset: 0, anchor: 'building' },
        }) as const,
    ),
    ...(['stair', 'ramp', 'void'] as const).map((kind) => ({ kind })),
  ];
  for (const thing of things) {
    const bare = draw(project(element({}))).svg;
    const { svg } = draw(
      project(element({}), element({ id: 'T1', ...placed, ...thing })),
    );
    expect(svg, JSON.stringify(thing)).not.toMatch(/NaN|undefined/);
    expect(svg.length, JSON.stringify(thing)).toBeGreaterThan(bare.length);
  }
});
