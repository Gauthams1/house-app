import { assetCatalog } from '@house/project-model';
export interface SurfaceSpec {
  id: string;
  albedo: string;
  normal: string;
  roughness: string;
  /** Average of the albedo picture, to show until this has arrived. */
  average: number;
}
const averages: Record<string, number> = {
  'MAT-001': 0xd7d4d0,
  'MAT-002': 0x807e6d,
  'MAT-003': 0x525749,
  'MAT-004': 0xb19d7a,
  'MAT-005': 0x806042,
  'MAT-006': 0xa37654,
  'MAT-007': 0x7e6651,
  'MAT-008': 0x423021,
  'MAT-009': 0x58544e,
  'MAT-010': 0xa68666,
  'MAT-011': 0x4f4f4c,
  'MAT-012': 0x524438,
  'SURF-asphalt': 0x5d5d5d,
  'SURF-concrete': 0xb8b8b8,
  'SURF-grass': 0x64842b,
  'SURF-paving': 0x929484,
  'SURF-plaster': 0xd7d3d0,
  'SURF-sand': 0x9f8b81,
  'SURF-stone': 0xa18e78,
  'SURF-wood': 0xb16e3d,
};
const aliases: Record<string, string> = {
  plaster: 'MAT-001',
  timber: 'MAT-007',
  stone: 'MAT-003',
  concrete: 'MAT-010',
  brick: 'MAT-003',
  lawn: 'SURF-grass',
  foliage: 'SURF-grass',
};
function averageOf(directory: string): number {
  return averages[directory.split('/').at(-2) ?? ''] ?? 0xb8b0a4;
}
export function surfaceSpec(finish: string): SurfaceSpec | undefined {
  const id = aliases[finish] ?? finish;
  const asset = assetCatalog.find((a): boolean => a.id === id);
  if (!asset?.texture) return undefined;
  const pbr = asset.texture.endsWith('albedo-1024.webp');
  const directory = asset.texture.slice(0, asset.texture.lastIndexOf('/') + 1);
  return {
    id,
    average: averageOf(directory),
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
