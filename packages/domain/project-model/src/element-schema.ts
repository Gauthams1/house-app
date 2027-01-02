import { currentAssetId } from '@house/asset-catalog';
import { wallBindingsSchema } from './topology/schema';
import { z } from 'zod';
import { attachmentSchema } from './relationships/schema';
import { architectureSchema } from './architecture-schema';
export const openingSchema = z
  .object({
    roomId: z.string().min(1).max(80).describe('Host room id on the same level.'),
    hostWallId: z
      .string()
      .min(1)
      .max(80)
      .optional()
      .describe('Explicit wall element id.'),
    wall: z
      .enum(['north', 'east', 'south', 'west'])
      .describe('Room-local side: north is local y=0, not compass north.'),
    offset: z
      .number()
      .min(0)
      .max(20)
      .describe('Distance along the wall from its local x=0/y=0 end, metres.'),
    height: z.number().positive().max(10).describe('Opening height, metres.'),
    sill: z.number().min(0).max(10).optional().describe('Sill above floor, metres.'),
    destinationId: z
      .string()
      .min(1)
      .max(80)
      .optional()
      .describe('Neighbouring room id the door leads to.'),
    hinge: z
      .enum(['left', 'right'])
      .describe('Hinge at the span start (left) or end (right) along the wall.'),
    swing: z.enum(['in', 'out']).describe('Swing into or out of the host room.'),
  })
  .strict();
export const elementSchema = z
  .object({
    id: z.string().min(1).max(80).describe('Element id, e.g. R1, D1, W1, F1, V1.'),
    name: z.string().trim().min(1).max(120).describe('Display label.'),
    kind: z
      .enum(['room', 'door', 'furniture', 'window', 'stair', 'ramp', 'component', 'void'])
      .describe('Element kind.'),
    x: z
      .number()
      .min(-100)
      .max(100)
      .describe('Plot x, metres. Room: corner origin. Furniture/others: centre.'),
    y: z
      .number()
      .min(-100)
      .max(100)
      .describe('Plot y, metres, grows toward rear. Room: corner; others: centre.'),
    width: z.number().positive().max(200).describe('Size along local x, metres.'),
    depth: z.number().positive().max(200).describe('Size along local y, metres.'),
    rotation: z.number().describe('Degrees clockwise in plan.'),
    material: z.string().min(1).max(80).describe('Catalog material id.'),
    assetId: z
      .string()
      .max(80)
      .overwrite(currentAssetId)
      .optional()
      .describe('Catalog asset id.'),
    height: z.number().positive().max(10).optional().describe('Height, metres.'),
    roomId: z.string().min(1).max(80).optional().describe('Containing room id.'),
    opening: openingSchema.optional().describe('Door/window placement on a room wall.'),
    levelId: z
      .string()
      .min(1)
      .max(80)
      .optional()
      .describe('Level id; defaults to G when omitted.'),
    architecture: architectureSchema.optional(),
    attachment: attachmentSchema.optional(),
    wallBindings: wallBindingsSchema.optional(),
    elevationOffset: z
      .number()
      .min(-100)
      .max(100)
      .optional()
      .describe('Vertical offset from the level floor, metres.'),
    finishes: z
      .object({
        interior: z.string().min(1).max(80).describe('Interior finish material id.'),
        exterior: z.string().min(1).max(80).describe('Exterior finish material id.'),
        thickness: z.number().min(0.08).max(1).describe('Wall thickness, metres.'),
      })
      .strict()
      .optional(),
    circulation: z
      .object({
        from: z.string().min(1).max(80).describe('Start level id.'),
        to: z.string().min(1).max(80).describe('Adjacent level id it reaches.'),
        landing: z.number().min(0).max(5).describe('Landing length, metres.'),
      })
      .strict()
      .optional(),
  })
  .strict();
export type ModelElement = z.infer<typeof elementSchema>;
export type ElementKind = ModelElement['kind'];
export type Opening = z.infer<typeof openingSchema>;
export type Wall = Opening['wall'];
/** Structural capabilities of an element kind. Adding a kind forces a decision here. */
export interface KindTraits {
  /** May reference a hosting room through `roomId`. */
  roomHosted: boolean;
  /** Freely placed object checked against the plot. */
  placedObject: boolean;
  /** Can be attached to a host element. */
  attachable: boolean;
  /** Can be the host of an attachment; the rest use dedicated hosting rules. */
  attachmentHost: boolean;
  /** Stair or ramp: the kinds that carry circulation between levels. */
  vertical: boolean;
  /** Architectural insert: a component or a void. */
  architectural: boolean;
  /** Plan footprint is capped at 20 m a side. */
  cappedFootprint: boolean;
}
const none: KindTraits = {
  roomHosted: false,
  placedObject: false,
  attachable: false,
  attachmentHost: false,
  vertical: false,
  architectural: false,
  cappedFootprint: true,
};
// A kind missing from this table fails to compile.
export const kindTraits: Record<ElementKind, KindTraits> = {
  room: { ...none, attachmentHost: true },
  door: none,
  window: none,
  furniture: {
    ...none,
    roomHosted: true,
    placedObject: true,
    attachable: true,
    attachmentHost: true,
  },
  stair: { ...none, placedObject: true, vertical: true },
  ramp: { ...none, placedObject: true, vertical: true, cappedFootprint: false },
  component: {
    ...none,
    attachable: true,
    attachmentHost: true,
    architectural: true,
    cappedFootprint: false,
  },
  void: { ...none, roomHosted: true, architectural: true, cappedFootprint: false },
};
export const traitsOf = (e: ModelElement): KindTraits => kindTraits[e.kind];
