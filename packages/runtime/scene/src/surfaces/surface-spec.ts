import { assetCatalog } from '@house/project-model';
export interface SurfaceSpec {
  id: string;
  albedo: string;
  normal: string;
  roughness: string;
}
const aliases: Record<string, string> = {
  plaster: 'MAT-001',
  timber: 'MAT-007',
  stone: 'MAT-003',
  concrete: 'MAT-010',
  brick: 'MAT-003',
  lawn: 'SURF-grass',
  foliage: 'SURF-grass',
};
export function surfaceSpec(finish: string): SurfaceSpec | undefined {
  const id = aliases[finish] ?? finish;
  const asset = assetCatalog.find((a): boolean => a.id === id);
  if (!asset?.texture) return undefined;
  const pbr = asset.texture.endsWith('albedo-1024.webp');
  const directory = asset.texture.slice(0, asset.texture.lastIndexOf('/') + 1);
  return {
    id,
    albedo: asset.texture.replace('albedo-1024.webp', 'albedo-2048.webp'),
    normal: pbr
      ? directory + 'normal-1024.webp'
      : asset.texture.endsWith('.jpg')
        ? directory + 'normal.jpg'
        : '',
    roughness: pbr
      ? directory + 'roughness-1024.webp'
      : asset.texture.endsWith('.jpg')
        ? directory + 'roughness.jpg'
        : '',
  };
}
