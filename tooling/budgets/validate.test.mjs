import { expect, it } from 'vitest';
import { budgetFailures } from './validate.mjs';
function policy() {
  return {
    directoryLimit: 60,
    fragmentation: { minFiles: 40, minAverageLines: 40 },
    packageReview: { minFiles: 80, minLines: 2000 },
    directories: {},
    packages: {},
  };
}
function metrics(path, files, lines) {
  return { directories: [{ path, files, lines }], units: [] };
}
it('rejects 61 files at arbitrary depth, including UI/scene/apps', () => {
  for (const path of [
    'packages/foundation/ui/src/a/b',
    'packages/runtime/scene/src/a/b',
    'apps/desktop/src/a/b',
  ])
    expect(budgetFailures(metrics(path, 61, 4000), policy())[0]).toContain('exceeds 60');
});
it('enforces grandfathered caps without exempting descendants', () => {
  const rules = policy();
  rules.directories['packages/shell/editor-ui/src'] = {
    maxFiles: 86,
    reason: 'Existing root debt, measured and tracked in B13.2',
  };
  expect(
    budgetFailures(metrics('packages/shell/editor-ui/src', 86, 4000), rules),
  ).toEqual([]);
  expect(
    budgetFailures(metrics('packages/shell/editor-ui/src', 87, 4000), rules)[0],
  ).toContain('exceeds 86');
  const measured = metrics('packages/shell/editor-ui/src', 86, 4000);
  measured.directories.push({
    path: 'packages/shell/editor-ui/src/nested',
    files: 61,
    lines: 4000,
  });
  expect(budgetFailures(measured, rules)[0]).toContain('nested');
});
it('does not let a grandfathered cap bypass fragmentation or round away a failure', () => {
  const rules = policy();
  rules.directories['packages/shell/editor-ui/src'] = {
    maxFiles: 86,
    reason: 'Existing root debt, measured and tracked in B13.2',
  };
  expect(
    budgetFailures(metrics('packages/shell/editor-ui/src', 86, 3439), rules)[0],
  ).toContain('minimum 40');
  expect(
    budgetFailures(metrics('packages/shell/editor-ui/src', 86, 3440), rules),
  ).toEqual([]);
});
it('requires package ownership review and bounds a reviewed package by file count', () => {
  const measured = {
    directories: [],
    units: [{ path: 'packages/foundation/ui', files: 140, lines: 2552 }],
  };
  expect(budgetFailures(measured, policy())[0]).toContain('ownership review');
  const rules = policy();
  rules.packages['packages/foundation/ui'] = {
    maxFiles: 140,
    reason: 'Shared primitives and compound UI parts retain one public API',
  };
  expect(budgetFailures(measured, rules)).toEqual([]);
  measured.units[0].files = 141;
  expect(budgetFailures(measured, rules)[0]).toContain('baseline 140');
});
it('rejects stale or unbounded exception configuration', () => {
  const rules = policy();
  rules.directories['packages/deleted/src'] = {
    maxFiles: 86,
    reason: 'A removed directory cannot retain a blanket exception',
  };
  expect(() => budgetFailures({ directories: [], units: [] }, rules)).toThrow('Stale');
  rules.directories['packages/deleted/src'].maxFiles = Infinity;
  expect(() => budgetFailures(metrics('packages/deleted/src', 2, 100), rules)).toThrow(
    'Invalid bounded',
  );
});
