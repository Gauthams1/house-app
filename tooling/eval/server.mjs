import { join } from 'node:path';
import { URL, fileURLToPath, pathToFileURL } from 'node:url';
import { build } from 'tsup';

const root = new URL('../../', import.meta.url);
const outDir = fileURLToPath(new URL('node_modules/.cache/house-eval/', root));

/**
 * Bundles apps/desktop/src/eval/headless.ts the way the desktop build bundles main.ts
 * (workspace packages and zod inlined, electron external) and imports the result. The
 * bundle lives in node_modules/.cache so lint, format and line checks never see it.
 */
export async function loadLibrary() {
  await build({
    config: false,
    entry: {
      headless: fileURLToPath(new URL('apps/desktop/src/eval/headless.ts', root)),
    },
    outDir,
    format: ['esm'],
    platform: 'node',
    target: 'node22',
    outExtension: () => ({ js: '.mjs' }),
    noExternal: [/^@house\//, 'zod'],
    external: ['electron'],
    splitting: false,
    clean: false,
    dts: false,
    silent: true,
  });
  const url = pathToFileURL(join(outDir, 'headless.mjs')).href;
  return import(`${url}?built=${String(Date.now())}`);
}
