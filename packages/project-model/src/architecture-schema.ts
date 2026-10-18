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
    type: z.enum(componentTypes),
    offset: z.number().min(-20).max(30),
    anchor: z.enum(['building', 'site']),
  })
  .strict();
