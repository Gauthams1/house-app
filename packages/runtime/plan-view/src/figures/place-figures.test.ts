import { expect, it } from 'vitest';
import { defaultPreferences, referenceVilla } from '@house/project-model';
import type { Box } from '@house/project-model';
import type { Element } from '@house/editor-state';
import { boundsOf, footprint, middle } from '../geometry/footprint';
import { wallRuns } from '../geometry/wall-runs';
import { planBounds } from '../plan-bounds';
import { toScreen } from '../plan-camera';
import type { PlanView } from '../plan-camera';
import { isSide } from './clearance';
import { elementFigures } from './element-figures';
import type { FigureKey } from './element-figures';
import { CHIP } from './figure-line';
import { inTheWay } from './in-the-way';
import { placeFigures } from './place-figures';
import type { PlacedString } from './place-figures';
const file = referenceVilla('Villa');
const elements = file.elements.filter((e) => (e.levelId ?? 'G') === 'G');
const runs = wallRuns(elements);
const get = (id: string): Element => {
  const e = elements.find((o) => o.id === id);
  if (!e) throw new Error(`No element ${id}`);
  return e;
};
/** The drawing in windows of 1440, 1920, 1024 and 800 pixels. */
const SIZES = [
  { width: 864, height: 816 },
  { width: 1344, height: 1116 },
  { width: 624, height: 616 },
  { width: 400, height: 516 },
];
const viewOf = (size: PlanView['size'], over: Partial<PlanView> = {}): PlanView => ({
  size,
  frame: planBounds(elements),
  zoom: 1,
  pan: { x: 0, y: 0 },
  ...over,
});
const place = (e: Element, view: PlanView, keep?: FigureKey): PlacedString[] => {
  const drawn = { elements, runs, view, names: true, dimensions: true };
  const obstacles = inTheWay(e, { ...drawn, preferences: defaultPreferences });
  const strings = elementFigures(e, { elements, runs, building: file.building });
  return placeFigures(strings, view, obstacles, keep);
};
const boxes = (placed: PlacedString[]): Box[] =>
  placed
    .flatMap((s) => s.figures)
    .map(({ left: x, top: y }) => ({
      ...{ x, y },
      right: x + CHIP.width,
      bottom: y + CHIP.height,
    }));
const keys = (placed: PlacedString[]): string[] =>
  placed.flatMap((s) => s.figures).map((f) => f.key);
const isApart = (a: Box, b: Box): boolean =>
  a.right <= b.x || b.right <= a.x || a.bottom <= b.y || b.bottom <= a.y;
/** Pairs that touch, and figures that leave the drawing. */
const faults = (placed: PlacedString[], { width, height }: PlanView['size']): Box[] => {
  const all = boxes(placed);
  return all.filter(
    (a, i) =>
      Math.min(a.x, a.y, width - a.right, height - a.bottom) < 0 ||
      all.slice(i + 1).some((b) => !isApart(a, b)),
  );
};
/** The same view, moved so that an element stands in the middle. */
const lookAt = (e: Element, view: PlanView): PlanView => {
  const { x, y } = toScreen(view, middle(e));
  return {
    ...view,
    pan: { x: view.size.width / 2 - x, y: view.size.height / 2 - y },
  };
};

it.each(SIZES)(
  'never sets a figure on another or outside a drawing of $width',
  (size) => {
    const wrong = elements.filter((e) => faults(place(e, viewOf(size)), size).length > 0);
    expect(wrong.map((e) => e.id)).toEqual([]);
  },
);
it.each([0.5, 1.6, 4])('nor at %s times the size, around any element', (zoom) => {
  const [size = { width: 0, height: 0 }] = SIZES;
  const wrong = elements.filter((e) => {
    const placed = place(e, lookAt(e, viewOf(size, { zoom })));
    return placed.length === 0 || faults(placed, size).length > 0;
  });
  expect(wrong.map((e) => e.id)).toEqual([]);
});
it('shows all three figures of a door, and only its width where there is no room', () => {
  const [usual, , , narrow] = SIZES.map((size) => keys(place(get('D4'), viewOf(size))));
  expect(new Set(usual)).toEqual(new Set(['offset', 'width', 'remaining']));
  expect(narrow).toEqual(['width']);
});
it('keeps the figure that somebody types in, also where it would be left out', () => {
  const [, , , narrow = { width: 0, height: 0 }] = SIZES;
  expect(keys(place(get('D4'), viewOf(narrow), 'remaining'))).toContain('remaining');
});
it('draws the line of a room outside the room, along the side that it measures', () => {
  const view = viewOf({ width: 864, height: 816 });
  const room = boundsOf(footprint(get('G2')).map((p) => toScreen(view, p)));
  const [wide] = place(get('G2'), view).filter((s) => s.figures[0]?.key === 'width');
  const [width] = wide?.figures ?? [];
  if (!width) throw new Error('No width');
  expect(width.top + CHIP.height).toBeLessThan(room.y);
  expect(width.left + CHIP.width / 2).toBeCloseTo((room.x + room.right) / 2, -1);
});
it('never writes a free distance on the element, where it would read as its size', () => {
  const bed = { ...get('I5'), x: get('I5').x + 0.3 };
  for (const view of SIZES.map((size) => viewOf(size))) {
    const { x, y, right, bottom } = boundsOf(
      footprint(bed).map((p) => toScreen(view, p)),
    );
    const placed = place(bed, view).flatMap((s) => s.figures);
    const free = placed.filter((f) => isSide(f.key));
    expect(free.length).toBeGreaterThan(0);
    const on = free.filter(({ left, top }) => {
      const [cx, cy] = [left + CHIP.width / 2, top + CHIP.height / 2];
      return cx > x && cx < right && cy > y && cy < bottom;
    });
    expect(on).toEqual([]);
  }
});
it('leaves the element in sight', () => {
  const view = viewOf({ width: 864, height: 816 });
  const door = boundsOf(footprint(get('D4')).map((p) => toScreen(view, p)));
  expect(boxes(place(get('D4'), view)).every((b) => isApart(b, door))).toBe(true);
});
