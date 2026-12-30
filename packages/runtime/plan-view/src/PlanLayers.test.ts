import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { expect, it } from 'vitest';
import { defaultPreferences, referenceVilla } from '@house/project-model';
import { PlanLayers } from './PlanLayers';
const file = referenceVilla('Villa');
const ground = file.elements.filter((e) => (e.levelId ?? 'G') === 'G');
const draw = (props: object): string =>
  renderToStaticMarkup(
    createElement(PlanLayers, { elements: ground, building: file.building, ...props }),
  );

it('draws every element of a real house once, with no broken numbers', () => {
  const markup = draw({});
  for (const e of ground) expect(markup.split(`data-id="${e.id}"`)).toHaveLength(2);
  expect(markup).not.toMatch(/NaN|undefined|Infinity/);
});
it('draws floors, then shadows, furniture, walls and doors on top of each other', () => {
  const markup = draw({});
  const at = (text: string): number => markup.indexOf(text);
  const order = [
    'plan-element component layer-ground',
    'plan-element component layer-planting',
    'plan-element room',
    'plan-element furniture',
    'plan-walls',
    'plan-element door',
  ].map(at);
  expect(order).not.toContain(-1);
  expect(order).toEqual([...order].sort((a, b) => a - b));
  const shades = [...markup.matchAll(/class="shade"/g)].map((m) => m.index);
  expect(shades).toHaveLength(2);
  expect(shades[0]).toBeLessThan(at('plan-element component layer-planting'));
  expect(shades[1]).toBeGreaterThan(markup.lastIndexOf('plan-element room'));
  expect(shades[1]).toBeLessThan(at('plan-element furniture layer-object'));
});
it('offers elements as buttons with name, kind and size only where they can be chosen', () => {
  expect(draw({})).not.toContain('role="button"');
  const markup = draw({ format: defaultPreferences, selected: 'GL' });
  expect(markup.match(/role="button"/g)).toHaveLength(ground.length);
  expect(markup.match(/aria-pressed="true"/g)).toHaveLength(1);
  expect(markup).toContain('aria-label="Bedroom 2 bed, furniture, 1.80 × 2.10 m"');
  expect(markup).not.toContain('tabindex="0"');
  expect(markup).toContain('selected-outline');
});
