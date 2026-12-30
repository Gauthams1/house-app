import { createElement } from 'react';
import type { ReactElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { expect, it, vi } from 'vitest';
import { defaultPreferences } from '@house/project-model';
import type { Box } from '@house/project-model';
import type { Element } from '@house/editor-state';
import type { PlanView } from '../plan-camera';

vi.mock('@house/editor-react', async (importOriginal) => ({
  ...(await importOriginal<object>()),
  usePreferences: (): object => defaultPreferences,
}));
const { PlanDimensions } = await import('./PlanDimensions');
const { PlanRoomLabels } = await import('./PlanRoomLabels');
const { scaleLength } = await import('./DrawingAids');
const { roomLabel, split, textSize } = await import('./room-label');
type Label = ReturnType<typeof roomLabel>;
const { faceChain } = await import('./face-chain');
const html = (node: ReactElement): string => renderToStaticMarkup(node);
const room = (id: string, name: string, [x, y, width, depth]: number[]): Element => ({
  id,
  name,
  kind: 'room',
  x: x ?? 0,
  y: y ?? 0,
  width: width ?? 1,
  depth: depth ?? 1,
  rotation: 0,
  material: 'stone',
});
const view = (over: Partial<PlanView> = {}): PlanView => ({
  size: { width: 900, height: 700 },
  frame: { minX: 0, minY: 0, width: 12, depth: 8 },
  zoom: 1,
  pan: { x: 0, y: 0 },
  ...over,
});
const box = (x: number, y: number, right: number, bottom: number): Box => ({
  x,
  y,
  right,
  bottom,
});

it('measures each room on a face, then the whole face', () => {
  const rooms = [
    box(0, 0, 4.4, 5),
    box(4.4, 0, 10.6, 5),
    box(10.6, 0, 16, 5),
    box(0, 5, 7, 9),
  ];
  expect(faceChain(rooms, 'x')).toEqual([0, 4.4, 10.6, 16]);
  expect(faceChain(rooms, 'y')).toEqual([0, 5, 9]);
});
it('follows a stepped face and ignores walls hidden behind it', () => {
  const rooms = [box(0, 3, 6, 9), box(6, 0, 10, 9), box(2, 9, 4, 12)];
  expect(faceChain(rooms, 'x')).toEqual([0, 6, 10]);
});
it('labels the overall width and depth, and the rooms between them', () => {
  const elements = [room('A', 'Living', [0, 0, 7, 8]), room('B', 'Study', [7, 0, 5, 8])];
  const markup = html(createElement(PlanDimensions, { elements, view: view() }));
  for (const text of ['12.00 m', '8.00 m', '>7.00<', '>5.00<'])
    expect(markup).toContain(text);
});
it('measures the ground for the first room as long as there is none', () => {
  const ground = { minX: 0, minY: 0, width: 12, depth: 8 };
  const at = (elements: Element[]): string =>
    html(createElement(PlanDimensions, { elements, view: view(), ground }));
  expect(at([])).toMatch(/>12\.00 m<.*>8\.00 m</);
  expect(at([room('A', 'Living', [0, 0, 7, 8])])).not.toContain('12.00 m');
});
it('leaves out a measure that has no space for its text', () => {
  const elements = [
    room('A', 'Living', [0, 0, 11.8, 8]),
    room('B', 'Duct', [11.8, 0, 0.2, 8]),
  ];
  const markup = html(createElement(PlanDimensions, { elements, view: view() }));
  expect(markup).not.toContain('>0.20<');
});
it('drops detail step by step as a room gets smaller on screen', () => {
  const bedroom = room('G2', 'Parents bedroom', [0, 0, 4, 3]);
  const at = (zoom: number): Label =>
    roomLabel(bedroom, '12.0 m²', { elements: [bedroom], view: view({ zoom }) });
  expect(at(1)).toMatchObject({
    lines: ['Parents bedroom'],
    area: '12.0 m²',
    mark: false,
  });
  expect(at(0.42)).toMatchObject({ lines: ['Parents', 'bedroom'], mark: false });
  expect(at(0.15)).toMatchObject({ lines: ['G2'], mark: true });
  expect(at(0.05)).toBeUndefined();
});
it('never prints a name wider than the clear floor it stands on', () => {
  const bath = room('GE', 'Parents bath', [0, 0, 2.4, 2]);
  const wc: Element = {
    ...room('F1', 'WC', [0.6, 0.6, 1, 1]),
    kind: 'furniture',
    width: 1.1,
    depth: 1,
  };
  for (const zoom of [0.5, 1, 2, 4]) {
    const v = view({ zoom });
    const label = roomLabel(bath, '4.8 m²', { elements: [bath, wc], view: v });
    if (!label || label.mark) continue;
    expect(textSize(label).width).toBeLessThanOrEqual(2.4 * 61 * zoom);
  }
});
it('splits long names into even lines', () => {
  expect(split('Double-height family living', 2)).toEqual([
    'Double-height',
    'family living',
  ]);
  expect(split('Basement stair lobby', 3)).toEqual(['Basement', 'stair', 'lobby']);
  expect(split('Utility / laundry', 2)).toEqual(['Utility /', 'laundry']);
  expect(split('Study', 3)).toEqual(['Study']);
});
it('explains a room mark in the key', () => {
  const hall = room('H', 'Hall', [0, 0, 12, 7]);
  const store = room('S1', 'Linen storage', [0, 7, 0.8, 0.8]);
  const markup = html(
    createElement(PlanRoomLabels, { elements: [hall, store], view: view() }),
  );
  expect(markup.match(/S1/g)).toHaveLength(2);
  expect(markup).toContain('Linen storage');
});
it('uses a round scale length that stays readable at any zoom', () => {
  for (const pixels of [8, 14, 45, 180, 700]) {
    const metres = scaleLength(pixels);
    expect(metres * pixels).toBeGreaterThanOrEqual(50);
    expect(metres * pixels).toBeLessThanOrEqual(160);
  }
});
