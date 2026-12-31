import { defineConfig } from 'tsup';
import { version } from './package.json';
const outDir = new URL('./apps/desktop/dist', import.meta.url).pathname;
export default defineConfig([
  {
    entry: [new URL('./apps/desktop/src/main.ts', import.meta.url).pathname],
    outDir,
    format: ['esm'],
    platform: 'node',
    external: ['electron'],
    noExternal: [/^@house\//, 'zod'],
    define: { 'process.env.HOME_VERSION': JSON.stringify(version) },
  },
  {
    entry: [new URL('./apps/desktop/src/preload.ts', import.meta.url).pathname],
    outDir,
    format: ['cjs'],
    platform: 'node',
    external: ['electron'],
    noExternal: [/^@house\//],
  },
]);
