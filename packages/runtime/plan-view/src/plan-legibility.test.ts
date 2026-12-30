import { createElement } from 'react';
import type { ReactElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { expect, it, vi } from 'vitest';
import { defaultPreferences } from '@house/project-model';
import type { Element } from '@house/editor-state';

vi.mock('@house/editor-react', async (importOriginal) => ({
  ...(await importOriginal<object>()),
  usePreferences: (): object => defaultPreferences,
  useLevelName: (): string => 'Ground floor',
  useVisibleWorkspace: (): object => ({ elements: [] }),
}));
const { PlanDimensions } = await import('./PlanDimensions');
const { PlanRoomLabels } = await import('./PlanRoomLabels');
const { ElementShape } = await import('./ElementShape');
const { planScale } = await import('./plan-bounds');
const { PlanSnapshot } = await import('./PlanSnapshot');
const html = (node: ReactElement): string => renderToStaticMarkup(node);
const element = (kind: Element['kind']): Element => ({
  id: 'X1',
  name: 'Living',
  kind,
  x: 0,
  y: 0,
  width: 4,
  depth: 2,
  rotation: 0,
  material: 'stone',
});

it.each([
  { minX: 0, minY: 0, width: 12, depth: 8 },
  { minX: 0, minY: 0, width: 48, depth: 32 },
])('keeps dimension text at 12 drawing units for a $width m plan', (bounds) => {
  const scale = planScale(bounds, 1);
  const sizes = [
    ...html(createElement(PlanDimensions, { bounds, scale })).matchAll(
      /font-size:([\d.]+)/g,
    ),
  ].map((m) => Number(m[1]) * scale);
  expect(sizes).toHaveLength(3);
  for (const size of sizes) expect(size).toBeCloseTo(12);
});

it('labels both overall width and depth', () => {
  const bounds = { minX: 0, minY: 0, width: 12, depth: 8 };
  const markup = html(createElement(PlanDimensions, { bounds, scale: 1 }));
  expect(markup).toContain('12.00 m');
  expect(markup).toContain('8.00 m');
});

// Regression: labels render outside .plan-element, so without a fill they were black in Dark.
it('gives room labels a themed text colour', () => {
  const markup = html(
    createElement(PlanRoomLabels, {
      elements: [element('room')],
      scale: 1,
      selected: '',
    }),
  );
  expect(markup).toContain('<g transform="translate(100 50)" style="fill:var(--fg)">');
});

it.each(['door', 'window'] as const)('gives a %s a wide invisible target', (kind) => {
  const markup = html(createElement(ElementShape, { element: element(kind) }));
  expect(markup).toContain('stroke-width:16');
  expect(markup).toContain('pointer-events:all');
});

// Regression: project previews drew the floor slab last, so it hid every room.
it('draws slabs under rooms in project previews', () => {
  const slab = {
    ...element('component'),
    id: 'S1',
    architecture: { type: 'slab', offset: 0, anchor: 'building' },
  } as Element;
  const file = { version: 1, name: 'Villa', elements: [element('room'), slab] };
  const markup = html(createElement(PlanSnapshot, { file } as never));
  expect(markup.indexOf('plan-element component')).toBeGreaterThan(-1);
  expect(markup.indexOf('plan-element room')).toBeGreaterThan(
    markup.indexOf('plan-element component'),
  );
});
