import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { beforeEach, expect, it, vi } from 'vitest';
import { defaultPreferences, referenceVilla } from '@house/project-model';
import type { Problem } from './wrong-values';
const now = { readOnly: false };
vi.mock('@house/editor-react', async (importOriginal) => ({
  ...(await importOriginal<object>()),
  usePreferences: (): object => defaultPreferences,
  useWorkspace: (): object => now,
}));
const { PlanFigures } = await import('./PlanFigures');
const { elementFigures } = await import('./element-figures');
const { wallRuns } = await import('../geometry/wall-runs');
const elements = referenceVilla('Villa').elements.filter(
  (e) => (e.levelId ?? 'G') === 'G',
);
const floor = { elements, runs: wallRuns(elements) };
const nothing = (): void => undefined;
interface Case {
  problems?: Problem[];
  fixed?: boolean;
}
const draw = (id: string, { problems = [], fixed = false }: Case = {}): string => {
  const element = elements.find((e) => e.id === id);
  if (!element) throw new Error(`No element ${id}`);
  const strings = elementFigures(element, floor).map((s, i) => ({
    path: `M0 ${String(i)}`,
    figures: s.figures.map((f) => ({ ...f, fixed, left: 10, top: 10 })),
  }));
  const acts = { enter: (): boolean => true, restore: nothing, hold: nothing };
  const figures = {
    ...{ element, strings, boxes: [], ...acts },
    ...{ problems, reason: problems.at(-1)?.reason },
  };
  return renderToStaticMarkup(createElement(PlanFigures, { figures, leave: nothing }));
};
const all = (markup: string, pattern: RegExp): (string | undefined)[] =>
  [...markup.matchAll(pattern)].map((m) => m[1]);
beforeEach(() => {
  now.readOnly = false;
});

it('offers each measure as a field with its name and unit, along the wall', () => {
  const markup = draw('D4');
  expect(markup).toContain('aria-label="Measures of Bedroom 2 to Double-height family');
  expect(all(markup, /<input[^>]* aria-label="([^"]*)"/g)).toEqual([
    'Offset along wall in metres',
    'Width in metres',
    'Remaining wall in metres',
  ]);
  expect(all(markup, /<input[^>]* value="([^"]*)"/g)).toEqual(['0.15', '0.90', '3.75']);
});
it('shows plain numbers to people who can only look, with their names for listeners', () => {
  now.readOnly = true;
  const markup = draw('D4');
  expect(markup).not.toContain('<input');
  expect(markup).toMatch(/<span class="sr-only">Width in metres: <\/span>0\.90/);
});
it('shows a measure that others decide as a plain number', () => {
  const markup = draw('G2', { fixed: true });
  expect(markup).not.toContain('<input');
  expect(markup).toContain('4.40');
});
it('marks the wrong value, and ties the reason to it', () => {
  const markup = draw('D4', { problems: [{ key: 'width', reason: 'Too wide.' }] });
  expect(markup.match(/aria-invalid="true"/g)).toHaveLength(1);
  const [id = '?'] = all(markup, /aria-describedby="([^"]*)"/g);
  expect(markup).toContain(`<span id="${id}" hidden="">Too wide.</span>`);
});
