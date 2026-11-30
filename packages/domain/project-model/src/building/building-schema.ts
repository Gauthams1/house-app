import { z } from 'zod';
const distance = z.number().min(0).max(200);
export const levelSchema = z
  .object({
    id: z.string().min(1).max(80).describe('Level id, e.g. G, L1, B1. Ground is G.'),
    name: z.string().trim().min(1).max(80).describe('Display name.'),
    kind: z
      .enum(['basement', 'ground', 'upper'])
      .describe('basement: elevation < 0. ground: id G, elevation 0. upper: > 0.'),
    elevation: z
      .number()
      .min(-100)
      .max(100)
      .describe('Floor height above ground-floor level, metres (basements negative).'),
    height: z.number().min(2).max(10).describe('Storey height, metres.'),
  })
  .strict();
export const terrainSchema = z
  .object({
    undulation: z
      .number()
      .min(0)
      .max(1)
      .describe(
        'Gentle ground undulation, 0 flat to 1 rolling (about ±0.25 m). Stays flat near the building footprint.',
      ),
    mountains: z.boolean().describe('Show a distant mountain-ridge backdrop.'),
  })
  .strict();
export const siteSchema = z
  .object({
    ground: z
      .enum(['grass', 'desert'])
      .describe('Ground surface across the plot: grass lawn or desert sand.'),
    timeOfDay: z
      .enum(['golden', 'midday', 'dusk'])
      .describe('Lighting preset: sun angle, sky, haze and exposure.'),
    haze: z.number().min(0).max(1).describe('Atmospheric haze, 0 clear to 1 heavy.'),
    terrain: terrainSchema
      .optional()
      .describe('Ground undulation and mountain backdrop. Absent means flat, no ridge.'),
  })
  .strict();
export const buildingSchema = z
  .object({
    plot: z
      .object({
        width: distance.positive().describe('Plot size along plan x, metres.'),
        depth: distance
          .positive()
          .describe('Plot size along plan y, front (y=0) to rear, metres.'),
        front: distance.describe('Front setback from y=0, metres.'),
        rear: distance.describe('Rear setback from y=depth, metres.'),
        left: distance.describe('Left setback from x=0, metres.'),
        right: distance.describe('Right setback from x=width, metres.'),
        north: z
          .number()
          .min(0)
          .max(360)
          .describe('North-arrow rotation, degrees clockwise from plan up.'),
      })
      .strict(),
    footprint: z
      .object({
        x: distance.describe('Footprint corner x in plot coordinates, metres.'),
        y: distance.describe('Footprint corner y in plot coordinates, metres.'),
        width: distance.positive().describe('Footprint size along x, metres.'),
        depth: distance.positive().describe('Footprint size along y, metres.'),
        rotation: z
          .number()
          .describe('Degrees, metadata only: setting it does not rotate elements.'),
      })
      .strict(),
    levels: z.array(levelSchema).min(1).max(50),
    site: siteSchema
      .optional()
      .describe('Ground and lighting. Absent means the legacy lawn look.'),
  })
  .strict();
export type Building = z.infer<typeof buildingSchema>;
export type BuildingLevel = z.infer<typeof levelSchema>;
export type Site = z.infer<typeof siteSchema>;
export function defaultBuilding(): Building {
  return {
    plot: { width: 24, depth: 20, front: 2, rear: 2, left: 2, right: 2, north: 0 },
    footprint: { x: 2, y: 2, width: 16, depth: 12, rotation: 0 },
    levels: [
      { id: 'G', name: 'Ground floor', kind: 'ground', elevation: 0, height: 2.8 },
    ],
  };
}
