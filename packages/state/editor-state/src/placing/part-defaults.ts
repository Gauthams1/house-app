import type { PartType } from '@house/project-model';
/** What a building part is before anyone changes it. Lengths are in metres. */
export interface PartDefaults {
  width: number;
  depth: number;
  /** Without a height it is as high as the rooms of its floor. */
  height?: number;
  /** Where its underside is measured from, and how far above that it lies. */
  above: 'floor' | 'ceiling';
  offset: number;
  material: string;
  /** Moves with the house, or stays where it is on the plot. */
  anchor: 'building' | 'site';
  /** A line is drawn by its length, an area by both sides. A point has one size. */
  shape: 'line' | 'area' | 'point';
}
const part = (
  width: number,
  depth: number,
  rest: Partial<PartDefaults> = {},
): PartDefaults => ({
  width,
  depth,
  above: 'floor',
  offset: 0,
  material: 'plaster',
  anchor: 'building',
  shape: 'area',
  ...rest,
});
const line = { shape: 'line' } as const;
const point = { shape: 'point' } as const;
const overhead = { above: 'ceiling' } as const;
const site = { anchor: 'site' } as const;
const thin = { height: 0.2, offset: -0.2, material: 'MAT-004' };
export const partDefaults: Record<PartType, PartDefaults> = {
  wall: part(3, 0.2, line),
  roof: part(6, 5, { ...overhead, height: 0.25 }),
  slab: part(4, 4, thin),
  canopy: part(4, 2, { ...overhead, height: 0.22, material: 'timber' }),
  balcony: part(4, 1.5, thin),
  column: part(0.3, 0.3, point),
  parapet: part(4, 0.2, { ...line, ...overhead, height: 0.6, offset: 0.25 }),
  railing: part(3, 0.1, { ...line, height: 1.1, material: 'glass' }),
  screen: part(2, 0.1, { ...line, material: 'timber' }),
  solar: part(3.4, 1.8, {
    ...overhead,
    height: 0.08,
    offset: 0.55,
    material: 'solar',
  }),
  boundary: part(6, 0.2, { ...line, ...site, height: 1.5 }),
  gate: part(4, 0.2, { ...line, ...site, height: 1.5, material: 'metal' }),
  path: part(4, 1.2, { ...site, height: 0.1, offset: -0.1, material: 'stone' }),
  lawn: part(5, 5, { ...site, height: 0.08, offset: -0.15, material: 'lawn' }),
  planting: part(1.5, 1.5, { ...site, height: 3, material: 'foliage' }),
  light: part(0.3, 0.3, {
    ...point,
    ...overhead,
    height: 0.08,
    offset: -0.15,
    material: 'metal',
  }),
  apron: part(5, 5, { ...site, height: 0.18, offset: -0.18, material: 'stone' }),
  retaining: part(5, 0.3, { ...line, ...site, material: 'stone' }),
};
export const openingWidth = { door: 0.9, window: 1.2 } as const;
export const linkSize = {
  stair: { width: 1.25, depth: 4.3 },
  ramp: { width: 3, depth: 6 },
} as const;
export const voidSize = { width: 1.5, depth: 1.5 } as const;
/** Smallest and largest side of a room, in metres. */
export const roomSide = { min: 1, max: 20 } as const;
