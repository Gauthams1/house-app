import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { afterEach, expect, it } from 'vitest';
import { analyseCut, closure, folderEdges, globToRegExp, matching } from './cut.mjs';
import { importGraph } from './imports.mjs';

const roots = [];
afterEach(() => {
  for (const root of roots.splice(0)) rmSync(root, { recursive: true, force: true });
});
function tree(files) {
  const root = mkdtempSync(join(tmpdir(), 'graph-'));
  roots.push(root);
  for (const [path, text] of Object.entries(files)) {
    mkdirSync(dirname(join(root, path)), { recursive: true });
    writeFileSync(join(root, path), text);
  }
  return root;
}
const sample = () =>
  importGraph(
    tree({
      'a.ts': "import { b } from './b';\nimport { z } from 'zod';",
      'b.ts': "export * from './deep/c';",
      'deep/c.ts': "import('../d').then(() => 1);",
      'd.ts': 'export const d = 1;',
      'e.ts': "import { a } from './a';",
      'e.test.ts': "import './e';",
    }),
  );

it('resolves relative imports, re-exports and dynamic imports only', () => {
  const graph = sample();
  expect(graph.get('a.ts')).toEqual(['b.ts']);
  expect(graph.get('b.ts')).toEqual(['deep/c.ts']);
  expect(graph.get('deep/c.ts')).toEqual(['d.ts']);
  expect(graph.get('e.test.ts')).toEqual(['e.ts']);
});
it('computes the downward closure of seed files', () => {
  expect(closure(sample(), ['a.ts'])).toEqual(['a.ts', 'b.ts', 'd.ts', 'deep/c.ts']);
});
it('reports imports that leave a set and those that enter it', () => {
  const graph = sample();
  const clean = analyseCut(graph, closure(graph, ['a.ts']));
  expect(clean.leaving).toEqual([]);
  expect(clean.entering).toEqual([{ from: 'e.ts', to: 'a.ts' }]);
  const blocked = analyseCut(graph, ['a.ts']);
  expect(blocked.leaving).toEqual([{ from: 'a.ts', to: 'b.ts' }]);
});
it('counts edges between top-level folders', () => {
  expect(folderEdges(sample())).toEqual([
    ['. -> deep', 1],
    ['deep -> .', 1],
  ]);
});
it('matches globs within a segment and across segments', () => {
  expect(globToRegExp('asset-*.ts').test('asset-data-1.ts')).toBe(true);
  expect(globToRegExp('asset-*.ts').test('x/asset-a.ts')).toBe(false);
  expect(matching(['a/b/c.ts', 'a.ts'], ['a/**'])).toEqual(['a/b/c.ts']);
});
