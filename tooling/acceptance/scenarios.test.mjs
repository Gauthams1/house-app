import { expect, it } from 'vitest';
import { parseArgs, selectScenarios } from './cli.mjs';
import { changedIds } from './scenario.mjs';
import { scenarios } from './scenarios/index.mjs';
it('registers uniquely named scenarios that can run', () => {
  const names = scenarios.map((s) => s.name);
  expect(new Set(names).size).toBe(names.length);
  expect(names).toEqual([
    'plan-gestures',
    'gestures-3d',
    'field-errors',
    'keyboard-focus',
    'menu',
    'view-memory',
    'plot-boundary',
    'mcp-agent',
    'window-place',
    'quit',
    'crash',
  ]);
  expect(scenarios.every((s) => typeof s.run === 'function')).toBe(true);
});
it('parses command-line options and rejects unknown ones', () => {
  expect(parseArgs([])).toEqual({
    scenarios: [],
    reportDir: '.acceptance',
    keepProfile: false,
    list: false,
  });
  expect(
    parseArgs([
      '--scenario',
      'a,b',
      '--scenario',
      'c',
      '--keep-profile',
      '--report-dir',
      'out',
    ]),
  ).toEqual({
    scenarios: ['a', 'b', 'c'],
    reportDir: 'out',
    keepProfile: true,
    list: false,
  });
  expect(() => parseArgs(['--nope'])).toThrow('Unknown option --nope');
});
it('selects scenarios by name and refuses unknown names', () => {
  expect(selectScenarios(scenarios, []).length).toBe(scenarios.length);
  expect(selectScenarios(scenarios, ['view-memory']).map((s) => s.name)).toEqual([
    'view-memory',
  ]);
  expect(() => selectScenarios(scenarios, ['missing'])).toThrow(
    'Unknown scenario: missing',
  );
});
it('reports exactly which elements changed between two snapshots', () => {
  const before = { A: { x: 1 }, B: { x: 2 }, C: { x: 3 } };
  const after = { A: { x: 1 }, B: { x: 5 }, C: { x: 3 }, D: { x: 9 } };
  expect(changedIds(before, after)).toEqual(['B', 'D']);
});
