import { z } from 'zod';
const id = z.string().min(1).max(80);
export const wallBindingsSchema = z
  .object({ north: id, east: id, south: id, west: id })
  .strict()
  .describe('Wall element ids bounding the room, by room-local side.');
export const topologyCommandSchema = z
  .object({ type: z.literal('topology-migrate') })
  .strict();
