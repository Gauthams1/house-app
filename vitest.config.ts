import { defineConfig } from 'vitest/config';
import { version } from './package.json';
import { packageEntry, workspacePackages } from './tooling/workspace/packages.mjs';

const absolute = (path: string): string => new URL(`./${path}`, import.meta.url).pathname;

// Aliases come from the folder layout, so a new package needs no edit here.
const packageAliases = Object.fromEntries(
  workspacePackages()
    .filter((pkg): boolean => packageEntry(pkg).endsWith('/src/index.ts'))
    .map((pkg): [string, string] => [`@house/${pkg.name}`, absolute(packageEntry(pkg))]),
);

export default defineConfig({
  test: {
    env: { HOME_VERSION: version },
    include: ['packages/**/*.test.ts', 'apps/**/*.test.ts', 'tooling/**/*.test.mjs'],
  },
  resolve: {
    alias: {
      '@house/project-model/examples': absolute(
        'packages/domain/project-model/src/examples',
      ),
      ...packageAliases,
    },
  },
});
