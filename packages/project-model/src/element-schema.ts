import { wallBindingsSchema } from './topology/schema';
import { z } from 'zod';
import { attachmentSchema } from './relationships/schema';
import { architectureSchema } from './architecture-schema';
export const openingSchema = z
  .object({
    roomId: z.string().min(1).max(80),
    hostWallId: z.string().min(1).max(80).optional(),
    wall: z.enum(['north', 'east', 'south', 'west']),
    offset: z.number().min(0).max(20),
    height: z.number().positive().max(10),
    sill: z.number().min(0).max(10).optional(),
    destinationId: z.string().min(1).max(80).optional(),
    hinge: z.enum(['left', 'right']),
    swing: z.enum(['in', 'out']),
  })
  .strict();
export const elementSchema = z
  .object({
    id: z.string().min(1).max(80),
    name: z.string().trim().min(1).max(120),
    kind: z.enum([
      'room',
      'door',
      'furniture',
      'window',
      'stair',
      'ramp',
      'component',
      'void',
    ]),
    x: z.number().min(-100).max(100),
    y: z.number().min(-100).max(100),
    width: z.number().positive().max(200),
    depth: z.number().positive().max(200),
    rotation: z.number(),
    material: z.string().min(1).max(80),
    assetId: z.string().max(80).optional(),
    height: z.number().positive().max(10).optional(),
    roomId: z.string().min(1).max(80).optional(),
    opening: openingSchema.optional(),
    levelId: z.string().min(1).max(80).optional(),
    architecture: architectureSchema.optional(),
    attachment: attachmentSchema.optional(),
    wallBindings: wallBindingsSchema.optional(),
    elevationOffset: z.number().min(-100).max(100).optional(),
    finishes: z
      .object({
        interior: z.string().min(1).max(80),
        exterior: z.string().min(1).max(80),
        thickness: z.number().min(0.08).max(1),
      })
      .strict()
      .optional(),
    circulation: z
      .object({
        from: z.string().min(1).max(80),
        to: z.string().min(1).max(80),
        landing: z.number().min(0).max(5),
      })
      .strict()
      .optional(),
  })
  .strict();
export type ModelElement = z.infer<typeof elementSchema>;
export type Opening = z.infer<typeof openingSchema>;
export type Wall = Opening['wall'];
