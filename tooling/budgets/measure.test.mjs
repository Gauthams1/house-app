import { mkdtempSync, mkdirSync, readFileSync, writeFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { spawnSync } from 'node:child_process';
import { fileURLToPath, URL } from 'node:url';
import { join } from 'node:path';
import { afterEach, expect, it } from 'vitest';
import { measureWorkspace } from './measure.mjs';
const roots = [];
const policy = JSON.parse(
  readFileSync(new URL('./policy.json', import.meta.url), 'utf8'),
);
function fixture() {
  const root = mkdtempSync(join(tmpdir(), 'house-budget-'));
  roots.push(root);
  return root;
}
function write(root, path, text = 'export const value = 1;\n') {
  const pieces = path.split('/');
  mkdirSync(join(root, ...pieces.slice(0, -1)), { recursive: true });
  writeFileSync(join(root, path), text);
}
afterEach(() => {
  for (const root of roots.splice(0)) rmSync(root, { recursive: true, force: true });
});
it('measures arbitrary depth in renderer packages and desktop apps without an allowlist', () => {
  const root = fixture();
  write(root, 'packages/foundation/ui/src/a/b/c/view.tsx');
  write(root, 'packages/runtime/scene/src/a/b/model.ts');
  write(root, 'apps/desktop/src/a/b/native.ts');
  const result = measureWorkspace(root);
  expect(result.units.map((p) => p.files)).toEqual([1, 1, 1]);
  expect(
    result.directories.find((d) => d.path === 'packages/foundation/ui/src/a/b/c')?.files,
  ).toBe(1);
});
it('counts physical source lines consistently and excludes test/build/dependency output', () => {
  const root = fixture();
  write(root, 'packages/foundation/example/src/view.ts', 'a\nb\n');
  write(root, 'packages/foundation/example/src/view.test.ts', 'ignored');
  write(root, 'packages/foundation/example/src/view.test.tsx', 'ignored');
  write(root, 'packages/foundation/example/src/dist/generated.ts', 'ignored');
  write(root, 'packages/foundation/example/src/node_modules/dependency.ts', 'ignored');
  expect(measureWorkspace(root).units[0]).toEqual({
    path: 'packages/foundation/example',
    files: 1,
    lines: 2,
  });
});

function workspace(path, count) {
  const root = fixture();
  // The gate refuses a policy for a package that is not there.
  for (const unit of Object.keys(policy.packages)) write(root, `${unit}/src/base.ts`);
  for (let i = 1; i < count; i += 1)
    write(root, `${path}/source-${i}.ts`, '// measured line\n'.repeat(40));
  write(root, `${path}/base.ts`, '// measured line\n'.repeat(40));
  return root;
}
function run(root) {
  return spawnSync(
    process.execPath,
    [fileURLToPath(new URL('../check-budget.mjs', import.meta.url))],
    { cwd: root, encoding: 'utf8' },
  );
}
it('fails the actual lint gate for deeply nested UI growth', () => {
  const result = run(workspace('packages/foundation/ui/src/a/b', 61));
  expect(result.status).toBe(1);
  expect(result.stderr).toContain(
    'packages/foundation/ui/src/a/b: 61 direct source files exceeds 60',
  );
});
it('fails the actual lint gate for root growth after debt removal', () => {
  const result = run(workspace('packages/shell/editor-ui/src', 87));
  expect(result.status).toBe(1);
  expect(result.stderr).toContain('87 direct source files exceeds 60');
});

it('requires a new scene review above the measured asset baseline', () => {
  const root = workspace('packages/runtime/scene/src/meshes', 42);
  for (let i = 0; i < 42; i += 1)
    write(
      root,
      `packages/runtime/scene/src/other/part-${i}.ts`,
      '// measured line\n'.repeat(40),
    );
  const result = run(root);
  expect(result.status).toBe(1);
  expect(result.stderr).toContain(
    'packages/runtime/scene: 85 source files exceeds reviewed baseline 84',
  );
});
