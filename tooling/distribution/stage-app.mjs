import { cp, mkdir, readFile, writeFile, rm } from 'node:fs/promises';
import { resolve } from 'node:path';

export async function stageApp() {
  const root = resolve('.packaging/app');
  const source = JSON.parse(await readFile('package.json', 'utf8'));
  await rm(root, { recursive: true, force: true });
  await mkdir(root, { recursive: true });
  await cp('apps/desktop/dist', `${root}/apps/desktop/dist`, { recursive: true });
  await cp('packages/shell/editor-ui/dist', `${root}/packages/shell/editor-ui/dist`, {
    recursive: true,
  });
  await writeFile(`${root}/package.json`, JSON.stringify(metadata(source)));
  return root;
}
function metadata(source) {
  return {
    name: 'home',
    productName: 'Home',
    version: source.version,
    description: source.description,
    author: source.author,
    license: source.license,
    type: 'module',
    main: 'apps/desktop/dist/main.js',
  };
}
