import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, expect, it } from 'vitest';
import { groupRank, groups, packageEntry, workspacePackages } from './packages.mjs';

const roots = [];
afterEach(() => {
  for (const root of roots.splice(0)) rmSync(root, { recursive: true, force: true });
});
function fixture(layout) {
  const root = mkdtempSync(join(tmpdir(), 'workspace-'));
  roots.push(root);
  for (const [dir, name] of Object.entries(layout)) {
    mkdirSync(join(root, dir), { recursive: true });
    writeFileSync(join(root, dir, 'package.json'), JSON.stringify({ name }));
  }
  return root;
}

it('discovers packages by group folder in group order', () => {
  const root = fixture({
    'packages/shell/app': '@house/app',
    'packages/foundation/base': '@house/base',
  });
  expect(workspacePackages(root).map((p) => `${p.group}/${p.name}`)).toEqual([
    'foundation/base',
    'shell/app',
  ]);
});
it('rejects a package whose name differs from its folder', () => {
  const root = fixture({ 'packages/foundation/base': '@house/other' });
  expect(() => workspacePackages(root)).toThrow('must be @house/base');
});
it('rejects a folder that is not a known group', () => {
  const root = fixture({ 'packages/misc/base': '@house/base' });
  expect(() => workspacePackages(root)).toThrow('not a known group');
});
it('ranks groups from foundation upward and resolves entry points', () => {
  expect(groupRank('foundation')).toBe(0);
  expect(groupRank('shell')).toBe(groups.length - 1);
  expect(() => groupRank('misc')).toThrow('Unknown group');
  expect(packageEntry({ dir: 'packages/a/b', manifest: { name: '@house/b' } })).toBe(
    'packages/a/b/src/index.ts',
  );
});
