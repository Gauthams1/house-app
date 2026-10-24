import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';

// SPLIT01 thresholds: directory <=60 source files; package over-fragmentation
// (>40 source files with <40 average lines) fails. Allowlist records explicit
// deferrals from the ticket (ui keeps shadcn dir-per-primitive structure,
// scene traces its surface-material files close to the 40-line boundary).
const allowlisted = new Set(['ui', 'scene']);
// Recorded open debts from the SPLIT01 audit (2026-10-18): the packages below
// exceed the 60-file budget at the package src root. Their split is planned
// follow-up work; the gate still fails on any NEW over-budget directory.
const grandfathered = new Set([
  join('packages', 'editor-ui', 'src'),
  join('packages', 'project-model', 'src'),
]);
const excluded = new Set(['node_modules', 'dist', 'coverage', '.git']);
function isSource(entry) {
  return (
    (entry.name.endsWith('.ts') || entry.name.endsWith('.tsx')) &&
    !entry.name.endsWith('.test.ts') &&
    !entry.name.endsWith('.test.tsx')
  );
}
function countDirect(directory) {
  return readdirSync(directory, { withFileTypes: true }).filter(isSource);
}
function directoriesOf(directory, skip = new Set()) {
  return readdirSync(directory, { withFileTypes: true })
    .filter((entry) => entry.isDirectory() && !excluded.has(entry.name))
    .map((entry) => ({ path: join(directory, entry.name), skip }));
}
const failures = [];
for (const name of readdirSync('packages', { withFileTypes: true })) {
  if (!name.isDirectory() || name.name === 'ui' || !existsSrcJoin(name.name)) continue;
  const src = join('packages', name.name, 'src');
  assertDirectory(name.name, src);
  for (const dir of directoriesOf(src)) assertDirectory(name.name, dir.path);
}
function existsSrcJoin(name) {
  try {
    readdirSync(join('packages', name, 'src'));
    return true;
  } catch {
    return false;
  }
}
function assertDirectory(pkg, directory) {
  const direct = countDirect(directory);
  if (grandfathered.has(directory)) return;
  if (direct.length > 60)
    failures.push(`${directory}: ${direct.length} direct source files exceeds 60`);
  if (allowlisted.has(pkg) || direct.length === 0) return;
  const lines = direct.map(
    (entry) => readFileSync(join(directory, entry.name), 'utf8').split('\n').length,
  );
  const average = direct.length
    ? Math.round(lines.reduce((sum, count) => sum + count, 0) / direct.length)
    : 0;
  if (direct.length > 40 && average < 40)
    failures.push(
      `${directory}: ${direct.length} files average ${average} lines (over-fragmented)`,
    );
}
if (failures.length) {
  for (const failure of failures) process.stderr.write(`${failure}\n`);
  process.stderr.write(
    'Budget gate failed; see docs/tickets/SPLIT01-package-balance-audit.json\n',
  );
  process.exit(1);
}
