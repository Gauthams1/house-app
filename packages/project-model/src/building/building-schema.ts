import { z } from 'zod';
const distance = z.number().min(0).max(200);
export const levelSchema = z
  .object({
    id: z.string().min(1).max(80),
    name: z.string().trim().min(1).max(80),
    kind: z.enum(['basement', 'ground', 'upper']),
    elevation: z.number().min(-100).max(100),
    height: z.number().min(2).max(10),
  })
  .strict();
export const buildingSchema = z
  .object({
    plot: z
      .object({
        width: distance.positive(),
        depth: distance.positive(),
        front: distance,
        rear: distance,
        left: distance,
        right: distance,
        north: z.number().min(0).max(360),
      })
      .strict(),
    footprint: z
      .object({
        x: distance,
        y: distance,
        width: distance.positive(),
        depth: distance.positive(),
        rotation: z.number(),
      })
      .strict(),
    levels: z.array(levelSchema).min(1).max(50),
  })
  .strict();
export type Building = z.infer<typeof buildingSchema>;
export type BuildingLevel = z.infer<typeof levelSchema>;
export function defaultBuilding(): Building {
  return {
    plot: { width: 24, depth: 20, front: 2, rear: 2, left: 2, right: 2, north: 0 },
    footprint: { x: 2, y: 2, width: 16, depth: 12, rotation: 0 },
    levels: [
      { id: 'G', name: 'Ground floor', kind: 'ground', elevation: 0, height: 2.8 },
    ],
  };
}
