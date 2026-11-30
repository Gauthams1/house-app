import { readdirSync, readFileSync } from 'node:fs';
import { dirname, join, posix, relative, sep } from 'node:path';

const skipped = new Set(['node_modules', 'dist', 'coverage']);
const specifier = /(?:from\s*|import\s*\(\s*|import\s+)['"](\.[^'"]*)['"]/g;

function walk(dir) {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    if (skipped.has(entry.name)) return [];
    const path = join(dir, entry.name);
    return entry.isDirectory() ? walk(path) : [path];
  });
}

/** Source files under srcDir, as posix paths relative to it. */
export function listSources(srcDir) {
  return walk(srcDir)
    .filter((path) => /\.tsx?$/.test(path))
    .map((path) => relative(srcDir, path).split(sep).join('/'))
    .sort();
}

export function isTest(file) {
  return /\.test\.tsx?$/.test(file);
}

function resolveSpecifier(from, spec, files) {
  const base = posix.join(dirname(from), spec);
  const candidates = [
    base,
    `${base}.ts`,
    `${base}.tsx`,
    `${base}/index.ts`,
    `${base}/index.tsx`,
  ];
  return candidates.find((candidate) => files.has(candidate));
}

/** Map of file -> sorted relative imports resolved to files of the same tree. */
export function importGraph(srcDir) {
  const files = new Set(listSources(srcDir));
  const graph = new Map();
  for (const file of files) {
    const text = readFileSync(join(srcDir, file), 'utf8');
    const targets = [...text.matchAll(specifier)]
      .map((match) => resolveSpecifier(file, match[1], files))
      .filter((target) => target !== undefined && target !== file);
    graph.set(file, [...new Set(targets)].sort());
  }
  return graph;
}
