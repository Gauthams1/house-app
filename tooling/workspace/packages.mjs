import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

/**
 * Packages live in `packages/<group>/<name>`. Group order is the dependency
 * rule: a package may import its own group and any group listed before it.
 */
export const groups = [
  'foundation',
  'domain',
  'content',
  'state',
  'runtime',
  'features',
  'shell',
];

function directories(path) {
  return readdirSync(path, { withFileTypes: true })
    .filter((entry) => entry.isDirectory() && entry.name !== 'node_modules')
    .map((entry) => entry.name)
    .sort();
}

function readPackage(root, group, folder) {
  const dir = `packages/${group}/${folder}`;
  const manifest = JSON.parse(readFileSync(join(root, dir, 'package.json'), 'utf8'));
  if (manifest.name !== `@house/${folder}`)
    throw new Error(`${dir}: package name ${manifest.name} must be @house/${folder}`);
  return { name: folder, group, dir, manifest };
}

function readGroup(root, group) {
  const path = join(root, 'packages', group);
  if (!existsSync(path)) return [];
  return directories(path).map((folder) => readPackage(root, group, folder));
}

function assertLayout(root) {
  const path = join(root, 'packages');
  for (const entry of directories(path)) {
    if (!groups.includes(entry))
      throw new Error(`packages/${entry}: not a known group (${groups.join(', ')})`);
  }
}

/** Every workspace package under packages/, discovered from the folder layout. */
export function workspacePackages(root = process.cwd()) {
  if (!existsSync(join(root, 'packages'))) return [];
  assertLayout(root);
  return groups.flatMap((group) => readGroup(root, group));
}

/** Rank of a group; lower ranks are lower layers. */
export function groupRank(group) {
  const rank = groups.indexOf(group);
  if (rank < 0) throw new Error(`Unknown group ${group}`);
  return rank;
}

/** Source file of each package entry point, for path alias generation. */
export function packageEntry(pkg) {
  const exported = pkg.manifest.exports?.['.'] ?? './src/index.ts';
  return `${pkg.dir}/${exported.replace(/^\.\//, '')}`;
}
