import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { expect, it, vi } from 'vitest';
import { defaultPreferences } from '@house/project-model';
import type { Element, ElementKind } from '@house/editor-state';

vi.mock('@house/editor-react', async (importOriginal) => ({
  ...(await importOriginal<object>()),
  usePreferences: (): object => defaultPreferences,
}));

const { ElementLabel } = await import('./ElementShape');

function label(kind: ElementKind, width = 4, depth = 2): string {
  const element: Element = {
    id: 'X1',
    name: 'Thing',
    kind,
    x: 0,
    y: 0,
    width,
    depth,
    rotation: 0,
    material: 'stone',
  };
  return renderToStaticMarkup(createElement(ElementLabel, { element }));
}

it('centres a room label and appends the area to its id line', () => {
  const html = label('room', 4, 2);
  expect(html).toContain('<text x="100" y="50" text-anchor="middle">Thing</text>');
  expect(html).toContain('x="100" y="68"');
  expect(html).toMatch(/X1.*8\.\d+ m²/);
});

it.each<ElementKind>([
  'furniture',
  'stair',
  'ramp',
  'component',
  'void',
  'window',
  'door',
])('places a %s label above its origin without an area suffix', (kind) => {
  const html = label(kind);
  expect(html).toContain('<text x="0" y="-12" text-anchor="middle">Thing</text>');
  expect(html).toContain('class="plan-id" x="0" y="-26"');
  expect(html).not.toContain('m²');
});
