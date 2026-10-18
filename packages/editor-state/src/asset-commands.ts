import { assetCatalog } from '@house/project-model';
import type { Element } from './workspace-data';
export function assetInstance(id: string, revision: number): Element | undefined {
  const asset = assetCatalog.find((entry): boolean => entry.id === id);
  if (!asset || (!asset.model && !['vehicle', 'builtin'].includes(asset.kind)))
    return undefined;
  return {
    id: `F${String(revision + 2).padStart(2, '0')}`,
    name: assetName(asset.name, asset.category, asset.id),
    kind: 'furniture',
    x: 2.5,
    y: 2.8,
    width: asset.width,
    depth: asset.depth,
    rotation: 0,
    material: 'stone',
    assetId: id,
  };
}

function assetName(name: string, category: string, id: string): string {
  if (id === 'FUR-001-ALT') return 'Sofa';
  if (category === 'Vehicles') return name.split(' · ')[0] ?? name;
  return name.split(' · ').at(-1) ?? name;
}
