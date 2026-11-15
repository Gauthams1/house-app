import { readdirSync, readFileSync } from 'node:fs';
import { extname, join } from 'node:path';

const excluded = new Set([
  'node_modules',
  'dist',
  'coverage',
  '.git',
  'release',
  '.packaging',
  '.acceptance',
  '.eval',
]);
const extensions = new Set([
  '.ts',
  '.tsx',
  '.mjs',
  '.css',
  '.html',
  '.json',
  '.yaml',
  '.yml',
  '.md',
]);
function inspectFile(path) {
  if (!extensions.has(extname(path)) || path.endsWith('pnpm-lock.yaml')) return;
  const text = readFileSync(path, 'utf8');
  const count = text.split('\n').length - Number(text.endsWith('\n'));
  if (count > 200) throw new Error(`${path}: ${String(count)} lines exceeds 200`);
}
function inspectDirectory(path) {
  for (const entry of readdirSync(path, { withFileTypes: true })) {
    if (excluded.has(entry.name)) continue;
    const target = join(path, entry.name);
    if (entry.isDirectory()) inspectDirectory(target);
    else if (entry.isFile()) inspectFile(target);
  }
}
inspectDirectory('.');
