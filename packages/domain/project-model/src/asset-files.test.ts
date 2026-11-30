import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { expect, it } from 'vitest';
import { assetCatalog } from './asset-catalog';
function digest(path: URL): string {
  return createHash('sha256').update(readFileSync(path)).digest('hex');
}
const expected = new Map(
  readFileSync(new URL('./asset-files.csv', import.meta.url), 'utf8')
    .trim()
    .split(/\r?\n/)
    .map((line): [string, string] => {
      const [path = '', hash = ''] = line.split(',');
      return [path, hash];
    }),
);
function checkCopy(path: string): void {
  const relative = path.replace('./', '');
  const bundled = new URL(`../../../shell/editor-ui/public/${relative}`, import.meta.url);
  expect(digest(bundled)).toBe(expected.get(relative));
}
it('bundles every available texture and model byte-identically', (): void => {
  for (const asset of assetCatalog) {
    if (asset.texture) checkCopy(asset.texture);
    if (asset.texture.endsWith('albedo-1024.webp'))
      checkCopy(asset.texture.replace('albedo-1024.webp', 'albedo-2048.webp'));
    if (asset.model) checkCopy(asset.model);
  }
});

it('bundles preserved normal and roughness maps for every local material', () => {
  for (const asset of assetCatalog.filter((entry) => Boolean(entry.texture))) {
    const directory = asset.texture.slice(0, asset.texture.lastIndexOf('/') + 1);
    const suffix = asset.texture.endsWith('.jpg') ? '.jpg' : '-1024.webp';
    checkCopy(directory + 'normal' + suffix);
    checkCopy(directory + 'roughness' + suffix);
  }
});
it('bundles the preserved residential HDR byte-identically', () => {
  checkCopy('./environment/residential-sunset.hdr');
});
