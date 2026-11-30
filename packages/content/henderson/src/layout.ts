import type { ModelElement } from '@house/project-model';
/**
 * The Henderson concept render is unitless. It is read here as feet, which
 * gives a believable two-storey house (first floor 3.54 m, upper level 3.92 m).
 * Plan y runs from the plot front (y = 0, the concept's z = 64) to the rear.
 */
const FT = 0.3048;
const PLOT_X_OFFSET = 84;
const PLOT_FRONT_Z = 64;
export const cm = (units: number): number => Math.round(units * FT * 100);
export const metres = (units: number): number => cm(units) / 100;
/** Concept x to plot x, in whole centimetres so neighbouring rooms share walls exactly. */
export const plotX = (x: number): number => cm(x + PLOT_X_OFFSET);
export const plotY = (z: number): number => cm(PLOT_FRONT_Z - z);
export interface Span {
  x0: number;
  x1: number;
  z0: number;
  z1: number;
}
/** Rectangle in plot metres from concept x/z extents (z1 is the front edge). */
export function rect(s: Span): { x: number; y: number; width: number; depth: number } {
  const x = plotX(s.x0);
  const y = plotY(s.z1);
  return {
    x: x / 100,
    y: y / 100,
    width: (plotX(s.x1) - x) / 100,
    depth: (plotY(s.z0) - y) / 100,
  };
}

type Row = [string, string, string, number, number, number, number, number];
const GROUND = { z0: -22, z1: 10 };
// id, name, level, x0, x1, z0, z1, height (concept units)
const rows: Row[] = [
  ['GR1', 'Guest suite', 'G', -47, -35.4, GROUND.z0, GROUND.z1, 11],
  ['GR2', 'Study', 'G', -35.4, -24, GROUND.z0, GROUND.z1, 11],
  ['GR3', 'Utility and pantry', 'G', -24, -19, GROUND.z0, GROUND.z1, 11],
  ['GR4', 'Entry hall', 'G', -19, -9.5, GROUND.z0, GROUND.z1, 11],
  ['GR5', 'Stair hall', 'G', -9.5, 5, GROUND.z0, GROUND.z1, 11],
  ['GR6', 'Kitchen and dining', 'G', 5, 15, GROUND.z0, GROUND.z1, 11],
  ['GR7', 'Family room', 'G', 15, 20.5, GROUND.z0, GROUND.z1, 11],
  ['GR8', 'Great room', 'G', 20.5, 37, GROUND.z0, GROUND.z1, 11],
  ['GR9', 'Pool store', 'G', 37, 47, GROUND.z0, GROUND.z1, 11],
  ['UP1', 'Primary suite', 'L1', -47, -25, -14, 3, 11],
  ['UP5', 'Upper terrace', 'L1', -25, -12, -16, 3, 11],
  ['UP2', 'Gallery and stair', 'L1', -12, 2, -22, 0, 15.5],
  ['UP3', 'Glass living room', 'L1', 2, 37, -8, 7.4, 11.2],
  ['UP4', 'Guest bedroom', 'L1', 37, 47, -14, 3, 9.6],
];
const bedrooms = new Set(['GR1', 'UP1', 'UP4']);

export function hendersonRooms(): ModelElement[] {
  return rows.map(([id, name, levelId, x0, x1, z0, z1, h]): ModelElement => ({
    id,
    name,
    levelId,
    kind: 'room',
    ...rect({ x0, x1, z0, z1 }),
    rotation: 0,
    height: metres(h),
    material: bedrooms.has(id) ? 'MAT-005' : 'MAT-004',
    finishes: { interior: 'MAT-002', exterior: 'MAT-001', thickness: 0.2 },
  }));
}

/** Stair in the stair hall rising from the ground floor to the upper level. */
export function hendersonStairs(): ModelElement[] {
  return [
    {
      id: 'HST-GL',
      name: 'Ground to upper stair',
      kind: 'stair',
      levelId: 'G',
      x: 24.2,
      y: 19.6,
      width: 1.2,
      depth: 5.3,
      rotation: 0,
      material: 'MAT-007',
      circulation: { from: 'G', to: 'L1', landing: 1.3 },
    },
  ];
}
