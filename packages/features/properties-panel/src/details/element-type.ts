import { assetCatalog, kindName, partNames, shortAssetName } from '@house/editor-state';
import type { Element } from '@house/editor-state';
const assets = new Map(assetCatalog.map((asset) => [asset.id, asset]));
/** What makes two elements the same type: size of an opening, kind of part, library item. */
function typeKey({ kind, architecture, assetId, ...e }: Element): string {
  if (assetId) return assetId;
  if (e.opening) return [kind, e.width.toFixed(2), e.opening.height.toFixed(2)].join(' ');
  return architecture?.type ?? kind;
}
export function countOfType(e: Element, all: Element[]): number {
  const key = typeKey(e);
  return all.filter((other): boolean => typeKey(other) === key).length;
}
/** "Door 0.90 × 2.10 m", "Canopy", "Main modular sofa". */
export function typeName(
  e: Element,
  size: (size: { width: number; depth: number }) => string,
): string {
  const asset = assets.get(e.assetId ?? '');
  if (asset) return shortAssetName(asset.name);
  if (e.opening)
    return `${kindName(e)} ${size({ width: e.width, depth: e.opening.height })}`;
  return e.architecture ? partNames[e.architecture.type] : kindName(e);
}
/** Under which licence the 3D model of a library item may be used. */
export function licenceOf(e: Element): string | undefined {
  const asset = assets.get(e.assetId ?? '');
  if (!asset) return undefined;
  if (asset.license.startsWith('CC0')) return 'CC0 1.0';
  if (asset.license.startsWith('CC-BY-4.0')) return 'CC BY 4.0';
  return /^project.owned/i.test(asset.license) ? 'Made by Home' : 'Licence not recorded';
}
