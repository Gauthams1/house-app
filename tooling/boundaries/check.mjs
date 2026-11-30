import { readdirSync, readFileSync } from 'node:fs';
import { builtinModules } from 'node:module';
import { join } from 'node:path';
import { workspacePackages } from '../workspace/packages.mjs';
import {
  assertAcyclic,
  assertDependency,
  assertGroupOrder,
  rendererPackages,
} from './layers.mjs';
const builtins = new Set([...builtinModules, 'electron']);
const packages = workspacePackages();
const manifests = Object.fromEntries(packages.map((p) => [p.name, p.manifest]));
const groups = Object.fromEntries(packages.map((p) => [p.name, p.group]));
function sourceFiles(path) {
  return readdirSync(path, { withFileTypes: true }).flatMap((entry) => {
    const target = join(path, entry.name);
    return entry.isDirectory() ? sourceFiles(target) : [target];
  });
}
function verifyImports(name, file) {
  if (!/\.(ts|tsx)$/.test(file)) return;
  const source = readFileSync(file, 'utf8');
  const specs = [...source.matchAll(/(?:from\s*|import\s*\()['"]([^'"]+)/g)];
  for (const [, spec] of specs) verifySpecifier(name, spec, file);
}
function verifySpecifier(name, spec, file) {
  if (
    rendererPackages.includes(name) &&
    (spec.startsWith('node:') || builtins.has(spec))
  ) {
    throw new Error(`${file}: native API ${spec} is forbidden in renderer packages`);
  }
  if (!spec.startsWith('@house/')) return;
  const target = spec.slice(7).split('/')[0];
  const manifest = manifests[name];
  if (!manifest.dependencies?.[`@house/${target}`])
    throw new Error(`${file}: undeclared ${target}`);
  assertDependency(name, target);
  assertGroupOrder(name, groups[name], target, groups[target]);
  if (spec.includes('/src/')) throw new Error(`${file}: private source import ${spec}`);
}
function packageDir(name) {
  return packages.find((p) => p.name === name).dir;
}
const graph = Object.fromEntries(
  Object.entries(manifests).map(([name, manifest]) => [
    name,
    Object.keys(manifest.dependencies ?? {})
      .filter((dep) => dep.startsWith('@house/'))
      .map((dep) => dep.slice(7)),
  ]),
);
for (const name of Object.keys(manifests)) {
  assertAcyclic(graph, name);
  for (const dependency of graph[name]) assertDependency(name, dependency);
  for (const file of sourceFiles(join(packageDir(name), 'src')))
    verifyImports(name, file);
}
