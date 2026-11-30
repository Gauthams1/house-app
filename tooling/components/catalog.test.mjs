import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { URL } from 'node:url';
import { expect, it } from 'vitest';
const root = new URL('../../', import.meta.url).pathname;
const directory = resolve(
  root,
  'packages/features/settings/src/developer/components/catalog',
);
const entries = readdirSync(directory).flatMap((name) =>
  JSON.parse(readFileSync(resolve(directory, name), 'utf8')),
);
function exportsOf(file) {
  const text = readFileSync(file, 'utf8');
  const direct = [...text.matchAll(/export (?:function|const) (\w+)/g)].map((m) => m[1]);
  const forwarded = [
    ...text.matchAll(/export\s+(?:\{([^}]+)\}|(\*))\s+from\s+['"]([^'"]+)/g),
  ].flatMap((match) => {
    return match[1]
      ? match[1]
          .split(',')
          .map((s) => s.trim().split(' as ').at(-1))
          .filter(Boolean)
      : exportsOf(sourcePath(file, match[3]));
  });
  return [...direct, ...forwarded];
}
function sourcePath(file, specifier) {
  const base = resolve(dirname(file), specifier);
  return existsSync(`${base}.ts`) ? `${base}.ts` : `${base}.tsx`;
}
it('catalogs every public UI runtime export with existing source paths', () => {
  const names = entries.flatMap((entry) => entry.exports);
  const publicNames = exportsOf(resolve(root, 'packages/foundation/ui/src/index.ts'));
  expect(
    publicNames.filter((name) => !names.includes(name) && name !== 'stagedFieldKey'),
  ).toEqual([]);
  expect(new Set(entries.map((e) => e.id)).size).toBe(entries.length);
  expect(entries.every((entry) => existsSync(resolve(root, entry.source)))).toBe(true);
});
