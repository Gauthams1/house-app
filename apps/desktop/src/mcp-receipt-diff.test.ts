import { expect, it } from 'vitest';
import type { ModelElement, ProjectFile } from '@house/project-model';
import { receiptChanges } from './mcp-receipt-diff';
const element = (id: string): ModelElement => ({
  id,
  name: id,
  kind: 'furniture',
  x: 1,
  y: 2,
  width: 1,
  depth: 1,
  rotation: 0,
  material: 'stone',
});
const project = (elements: ModelElement[]): ProjectFile => ({
  version: 1,
  name: 'Diff',
  elements,
});
it('ignores key order and reports only values that differ', () => {
  const reordered = Object.fromEntries(Object.entries(element('F1')).reverse());
  const same = receiptChanges(
    project([element('F1')]),
    project([reordered as ModelElement]),
  );
  expect(same.changed).toEqual([]);
  const moved = receiptChanges(
    project([element('F1'), element('F2')]),
    project([{ ...element('F1'), x: 5 }, element('F2')]),
  );
  expect(moved).toMatchObject({ created: [], changed: ['F1'], deleted: [] });
});
it('caps each id list at 100 but keeps the full totals and says so', () => {
  const many = Array.from({ length: 150 }, (_, n) => element(`F${String(n)}`));
  const result = receiptChanges(project([]), project(many));
  expect(result.created).toHaveLength(100);
  expect(result.counts).toEqual({ created: 150, changed: 0, deleted: 0 });
  expect(result.truncated).toBe(true);
  expect(receiptChanges(project(many), project(many)).truncated).toBe(false);
});
