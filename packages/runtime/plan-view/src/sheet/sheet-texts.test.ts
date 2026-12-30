import { expect, it } from 'vitest';
import { defaultPreferences, referenceVilla } from '@house/project-model';
import type { Preferences, ProjectFile } from '@house/editor-state';
import type { BuildingLevel } from '@house/project-model';
import { drawSheet } from './draw-sheet';
import type { DrawnSheet } from './draw-sheet';
import { setText, textWidth } from './letters';
import { drawingNumber, drawingTitle } from './sheet-titles';
const villa = referenceVilla('Reference villa');
const [bedroom] = villa.elements.filter((e) => e.name === 'Bedroom 2');
const draw = (
  file: ProjectFile,
  over: Partial<Preferences> = {},
  level = 'G',
): DrawnSheet =>
  drawSheet({
    file,
    level,
    preferences: { ...defaultPreferences, ...over },
    date: new Date(2026, 11, 30),
  });
const layer = (svg: string, id: string): string =>
  new RegExp(`<g id="${id}">(.*?)</g>`).exec(svg)?.[1] ?? '';
const texts = (marks: string): (string | undefined)[] =>
  [...marks.matchAll(/>([^<]+)<\/text>/g)].map(([, text]) => text);

it('fills the title block from the project and the preferences', () => {
  const { svg, title } = draw(
    villa,
    { office: 'Studio Nord', author: 'A. Berg', scale: '200', units: 'm' },
    'L1',
  );
  const said = texts(layer(svg, 'title-block'));
  expect(title).toBe('First floor plan');
  for (const value of ['Studio Nord', 'Reference villa', title, 'First', '+3.45 m'])
    expect(said).toContain(value);
  for (const value of ['A. Berg', '30 Dec 2026', '1:200', 'A3', 'A-01'])
    expect(said).toContain(value);
  expect(said).toContain('Schematic, not for construction');
});
it('draws the title block by itself with the same words, all of them inside', () => {
  const over = { office: 'Studio Nord', author: 'A. Berg', units: 'm' } as const;
  const { svg, titleBlock } = draw(villa, over, 'L1');
  const said = texts(titleBlock);
  for (const value of ['Studio Nord', 'Reference villa', 'A. Berg', 'A-01'])
    expect(said).toContain(value);
  expect(texts(layer(svg, 'title-block'))).toEqual(expect.arrayContaining(said));
  const height = Number(/viewBox="0 0 72 ([\d.]+)"/.exec(titleBlock)?.[1]);
  expect(height).toBeGreaterThan(80);
  for (const { y } of linesOf(titleBlock)) expect(y).toBeLessThan(height - 5);
});
it('writes names as text, whatever is in them', () => {
  const name = 'Haus <b> & "Söhne"\u0000\u000b';
  const { svg } = draw({
    ...villa,
    name,
    elements: bedroom ? [{ ...bedroom, name }] : [],
  });
  const safe = 'Haus &lt;b&gt; &amp; &quot;Söhne&quot;';
  expect(svg).toContain(`<title>${safe}, Ground floor plan, 1:100 on A3</title>`);
  expect(layer(svg, 'names')).toContain('&lt;b&gt;');
  expect(svg).not.toMatch(/&(?!amp;|lt;|gt;|quot;)/);
  for (const unprintable of ['\u0000', '\u000b']) expect(svg).not.toContain(unprintable);
});
interface Line {
  text: string;
  x: number;
  y: number;
  end: number;
}
const lettering =
  /<text x="([\d.]+)" y="([\d.]+)"[^>]*font-size="([\d.]+)"([^>]*)>([^<]+)</g;
/** Lines of text, row by row and from left to right. */
const linesOf = (marks: string): Line[] =>
  [...marks.matchAll(lettering)]
    .map(([, x, y, size, style = '', text = '']) => {
      const width = textWidth(text, Number(size), style.includes('700'));
      return { text, x: Number(x), y: Number(y), end: Number(x) + width };
    })
    .sort((a, b) => a.y - b.y || a.x - b.x);
it.each([
  ['A3', 410],
  ['A4', 287],
] as const)('keeps long names inside their cells on %s', (sheet, edge) => {
  const name =
    'Two family house with a workshop, a guest flat and a winter garden, Berlin';
  const office = 'Donaudampfschifffahrtsgesellschaftskapitänsbüroarchitekturabteilungen';
  const { svg } = draw({ ...villa, name }, { sheet, office, author: office });
  const lines = linesOf(layer(svg, 'title-block'));
  expect(lines.map((l) => l.text).join(' ')).toContain('Two family house with a');
  for (const [i, line] of lines.entries()) {
    const next = lines[i + 1];
    const space = next?.y === line.y ? next.x : edge;
    expect(line.end, line.text).toBeLessThan(space - 1);
  }
});
it.each(['B1', 'G', 'L1'])('explains every mark on floor %s in the strip', (floor) => {
  const { svg } = draw(villa, { sheet: 'A4', scale: '200' }, floor);
  const ids = new Set(villa.elements.map((e) => e.id));
  const marks = texts(layer(svg, 'names')).filter((text = '') => ids.has(text));
  expect(texts(layer(svg, 'title-block'))).toEqual(expect.arrayContaining(marks));
  // Small rooms on a small sheet: this floor has such marks.
  expect(marks.length).toBeGreaterThan(0);
});
it('leaves names and areas out when labels are off', () => {
  const { svg } = draw(villa, { showLabels: false }, 'G');
  expect(svg).not.toContain('Bedroom 2');
  expect(svg).not.toContain('m²');
});
it('says so when a floor is still empty', () => {
  const { svg } = draw({ version: 1, name: 'New house', elements: [] });
  expect(svg).toContain('>No rooms on this floor yet</text>');
});
it('names drawings after their floor', () => {
  const titles = ['Ground', 'first', 'Ground floor', 'Basement', 'Roof plan'];
  expect(titles.map(drawingTitle)).toEqual([
    'Ground floor plan',
    'First floor plan',
    'Ground floor plan',
    'Basement plan',
    'Roof plan',
  ]);
});
it('numbers floors by their height, not by their place in the file', () => {
  const floor = (elevation: number): BuildingLevel => ({
    id: String(elevation),
    name: String(elevation),
    kind: 'upper',
    elevation,
    height: 3,
  });
  const levels = [6, -6, 0, 3, -3].map(floor);
  expect(levels.map((l) => drawingNumber(levels, l))).toEqual([
    'A-02',
    'A-B2',
    'A-00',
    'A-01',
    'A-B1',
  ]);
});
it('sets text on more lines first, then smaller, and shortens it only at last', () => {
  const space = { width: 30, lines: 2, sizes: [5, 2.5] };
  expect(setText('Garden house', space)).toEqual({ lines: ['Garden', 'house'], size: 5 });
  const smaller = setText('Garden house with a boat shed', space);
  expect(smaller).toEqual({ lines: ['Garden house with a boat', 'shed'], size: 2.5 });
  const { lines } = setText(
    'Garden house at the lake with a boat shed and a pier',
    space,
  );
  expect(lines).toHaveLength(2);
  expect(lines.at(-1)).toMatch(/…$/);
  expect(setText('Überlandstraße', { ...space, width: 8 }).lines.join('')).toMatch(/^Ü/);
});
