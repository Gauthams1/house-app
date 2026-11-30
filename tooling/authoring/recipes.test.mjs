import { readFileSync } from 'node:fs';
import { URL } from 'node:url';
import { expect, it } from 'vitest';
import { runRecipe } from '../../packages/content/authoring/src/index.ts';
import { loadRecipe } from './load-recipe.mjs';

const root = new URL('../../packages/content/example-projects/', import.meta.url);
const path = (relative) => new URL(relative, root).pathname;

it('replaying the Henderson recipe reproduces the committed project', () => {
  const result = runRecipe(loadRecipe(path('recipes/henderson/recipe.json')));
  const committed = JSON.parse(
    readFileSync(path('projects/henderson.house.json'), 'utf8'),
  );
  expect(result.file).toEqual(committed);
});
it('keeps every Henderson step small enough to review and to send in one batch', () => {
  const recipe = loadRecipe(path('recipes/henderson/recipe.json'));
  for (const step of recipe.steps) expect(step.ops.length).toBeLessThanOrEqual(30);
  expect(new Set(recipe.steps.map((s) => s.id)).size).toBe(recipe.steps.length);
});
