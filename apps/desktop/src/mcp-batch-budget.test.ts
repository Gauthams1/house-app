import { expect, it } from 'vitest';
import { defaultBuilding } from '@house/project-model';
import type { ProjectFile } from '@house/project-model';
import { assertCommandPermission } from './mcp-command-access';
import { ToolError } from './mcp-errors';
import {
  assertBatchBudget,
  batchBudget,
  createBatchBudget,
  maxBatchCommands,
} from './mcp-batch-budget';
function project(count: number): ProjectFile {
  const elements = Array.from({ length: count }, (_, index) => ({
    id: `e${String(index)}`,
    name: `e${String(index)}`,
    kind: 'component' as const,
    levelId: 'G',
    x: 3 + (index % 20) * 0.5,
    y: 3 + (Math.floor(index / 20) % 20) * 0.4,
    width: 0.3,
    depth: 0.3,
    height: 0.2,
    rotation: 0,
    material: 'plaster',
    architecture: { type: 'roof' as const, offset: 0, anchor: 'building' as const },
  }));
  return { version: 1, name: 'Budget', building: defaultBuilding(), elements };
}
const plot = { type: 'plot' as const, plot: defaultBuilding().plot };
const commands = (count: number): unknown[] => Array.from({ length: count }, () => plot);
it.each([
  [0, 100, true],
  [200, 100, true],
  [201, 100, false],
  [250, 80, true],
  [250, 81, false],
  [1000, 20, true],
  [1000, 21, false],
  [5000, 4, true],
  [5000, 5, false],
  [10_000, 2, true],
  [10_000, 3, false],
  [10_000, 1, true],
])('%i elements with %i commands within budget: %s', (elements, count, within) => {
  const run = (): void => {
    assertBatchBudget(project(elements), commands(count));
  };
  if (within) expect(run).not.toThrow();
  else expect(run).toThrow('Batch too large');
});
it('names the budget and how to split the 100-command, 5000-element audit case', () => {
  const file = project(5000);
  expect(() => {
    assertBatchBudget(file, commands(100));
  }).toThrow(
    /100 commands on 5000 elements cost 500000 units, over the budget of 20000.*at most 4 commands.*No changes applied/,
  );
  expect(maxBatchCommands(file)).toBe(4);
});
it('always allows a single command and exposes the budget it enforces', () => {
  expect(maxBatchCommands(project(10_000))).toBe(2);
  expect(batchBudget).toEqual({ units: 20_000, minElements: 200 });
  expect(() => {
    assertBatchBudget(project(10_000), commands(1));
  }).not.toThrow();
});
it('keeps the largest allowed batch on 5000 elements inside the 5 s acknowledgement window', () => {
  const file = project(5000);
  const batch = { type: 'batch' as const, commands: [plot, plot, plot, plot] };
  const start = performance.now();
  assertCommandPermission(batch, file);
  const elapsed = performance.now() - start;
  expect(elapsed).toBeLessThan(5000);
});
function refusal(file: ProjectFile, count: number): ToolError {
  const batch = { type: 'batch' as const, commands: commands(count) as never };
  try {
    assertCommandPermission(batch, file);
  } catch (error) {
    if (error instanceof ToolError) return error;
    throw error;
  }
  throw new Error('Expected the batch to be refused');
}
it('refuses an oversize batch at the permission gate with a typed, splittable error', () => {
  const { detail } = refusal(project(5000), 100);
  expect(detail.code).toBe('COMMAND_REJECTED');
  expect(detail.data).toMatchObject({ maxCommands: 4, budget: 20_000 });
  expect(detail.hint).toContain('No changes applied');
});
it('enforces whatever budget an instance is built with, independent of the default', () => {
  const tight = createBatchBudget({ units: 1000, minElements: 100 });
  const file = project(10);
  expect(tight.maxCommands(file)).toBe(10);
  expect(() => {
    tight.assert(file, commands(10));
  }).not.toThrow();
  expect(() => {
    tight.assert(file, commands(11));
  }).toThrow(/11 commands on 10 elements cost 1100 units, over the budget of 1000/);
  expect(maxBatchCommands(file)).toBe(100);
  expect(() => {
    assertBatchBudget(file, commands(11));
  }).not.toThrow();
});
