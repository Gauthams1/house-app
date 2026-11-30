import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join, relative, sep } from 'node:path';
const excluded = new Set([
  'node_modules',
  'dist',
  'coverage',
  '.git',
  'release',
  '.packaging',
]);
function source(entry) {
  return (
    entry.isFile() && /\.tsx?$/.test(entry.name) && !/\.test\.tsx?$/.test(entry.name)
  );
}
function key(root, path) {
  return relative(root, path).split(sep).join('/');
}
function lineCount(path) {
  const text = readFileSync(path, 'utf8');
  return text ? text.split(/\r?\n/).length - Number(text.endsWith('\n')) : 0;
}
function inspectDirectory(root, path) {
  const entries = readdirSync(path, { withFileTypes: true });
  const files = entries.filter(source);
  const lines = files.reduce((sum, entry) => sum + lineCount(join(path, entry.name)), 0);
  const own = { path: key(root, path), files: files.length, lines };
  const children = entries.filter((e) => e.isDirectory() && !excluded.has(e.name));
  return [
    own,
    ...children.flatMap((entry) => inspectDirectory(root, join(path, entry.name))),
  ];
}
function unitsAt(root, parent) {
  const path = join(root, parent);
  if (!existsSync(path)) return [];
  return readdirSync(path, { withFileTypes: true })
    .filter((e) => e.isDirectory() && !excluded.has(e.name))
    .map((e) => join(path, e.name))
    .filter((unit) => existsSync(join(unit, 'src')));
}
function packageUnits(root) {
  const path = join(root, 'packages');
  if (!existsSync(path)) return [];
  return readdirSync(path, { withFileTypes: true })
    .filter((e) => e.isDirectory() && !excluded.has(e.name))
    .flatMap((group) => unitsAt(root, join('packages', group.name)));
}
export function measureWorkspace(root) {
  const units = [...packageUnits(root), ...unitsAt(root, 'apps')];
  const groups = units.map((path) => ({
    path: key(root, path),
    directories: inspectDirectory(root, join(path, 'src')),
  }));
  return {
    units: groups.map((g) => ({
      path: g.path,
      files: g.directories.reduce((n, d) => n + d.files, 0),
      lines: g.directories.reduce((n, d) => n + d.lines, 0),
    })),
    directories: groups.flatMap((g) => g.directories),
  };
}
