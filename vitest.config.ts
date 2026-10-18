import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    include: ['packages/**/*.test.ts', 'apps/**/*.test.ts', 'tooling/**/*.test.mjs'],
  },
  resolve: {
    alias: {
      '@house/editor-state': new URL(
        './packages/editor-state/src/index.ts',
        import.meta.url,
      ).pathname,
      '@house/desktop-bridge': new URL(
        './packages/desktop-bridge/src/index.ts',
        import.meta.url,
      ).pathname,
      '@house/project-model/examples': new URL(
        './packages/project-model/src/examples',
        import.meta.url,
      ).pathname,
      '@house/project-model': new URL(
        './packages/project-model/src/index.ts',
        import.meta.url,
      ).pathname,
    },
  },
});
