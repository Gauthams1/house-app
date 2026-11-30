import { z } from 'zod';
export const componentTypes = [
  'wall',
  'roof',
  'slab',
  'canopy',
  'balcony',
  'column',
  'parapet',
  'railing',
  'screen',
  'solar',
  'boundary',
  'gate',
  'path',
  'lawn',
  'planting',
  'light',
  'apron',
  'retaining',
] as const;
export const architectureSchema = z
  .object({
    type: z.enum(componentTypes).describe('Architectural component type.'),
    offset: z
      .number()
      .min(-20)
      .max(30)
      .describe('Vertical offset from the floor, metres.'),
    anchor: z
      .enum(['building', 'site'])
      .describe('building moves with the house; site stays on the plot.'),
  })
  .strict();
