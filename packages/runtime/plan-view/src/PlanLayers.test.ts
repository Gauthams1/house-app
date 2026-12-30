import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { expect, it } from 'vitest';
import { referenceVilla } from '@house/project-model';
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
it('draws walls over furniture and doors over walls', () => {
  const markup = draw({});
  const walls = markup.indexOf('plan-walls');
  expect(markup.indexOf('plan-element furniture')).toBeLessThan(walls);
  expect(markup.indexOf('plan-element door')).toBeGreaterThan(walls);
});
it('offers elements as buttons only in the interactive drawing', () => {
  expect(draw({})).not.toContain('role="button"');
  const markup = draw({ interactive: true, selected: 'GL' });
  expect(markup.match(/role="button"/g)).toHaveLength(ground.length);
  expect(markup.match(/aria-pressed="true"/g)).toHaveLength(1);
  expect(markup).toContain('selected-outline');
});
