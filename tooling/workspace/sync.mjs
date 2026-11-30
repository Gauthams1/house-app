import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import process from 'node:process';
import { fileURLToPath } from 'node:url';
import { packageEntry, workspacePackages } from './packages.mjs';

const target = 'tsconfig.paths.json';

/** Path aliases for packages that publish a src/index.ts entry point. */
export function renderPaths(root = process.cwd()) {
  const lines = workspacePackages(root)
    .filter((pkg) => packageEntry(pkg).endsWith('/src/index.ts'))
    .map((pkg) => `      "@house/${pkg.name}": ["./${packageEntry(pkg)}"]`);
  return [
    '{',
    '  "compilerOptions": {',
    '    "paths": {',
    lines.join(',\n'),
    '    }',
    '  }',
    '}',
    '',
  ].join('\n');
}

function main() {
  const wanted = renderPaths();
  if (process.argv.includes('--check')) {
    const current = existsSync(target) ? readFileSync(target, 'utf8') : '';
    if (current === wanted) return;
    process.stderr.write(`${target} is stale; run pnpm workspace:sync\n`);
    process.exitCode = 1;
    return;
  }
  writeFileSync(target, wanted);
}

if (process.argv[1] === fileURLToPath(import.meta.url)) main();
