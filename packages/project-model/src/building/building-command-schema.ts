import { topologyCommandSchema } from '../topology/schema';
import { attachCommandSchema, detachCommandSchema } from '../relationships/schema';
import { projectFileSchema } from '../project-file';
import { z } from 'zod';
import { buildingSchema, levelSchema } from './building-schema';
import { elementSchema } from '../element-schema';
export const singleBuildingCommandSchema = z.discriminatedUnion('type', [
  topologyCommandSchema,
  attachCommandSchema,
  detachCommandSchema,
  z.object({ type: z.literal('initialize') }).strict(),
  z
    .object({
      type: z.literal('new'),
      upper: z.number().int().min(0).max(20),
      basements: z.number().int().min(0).max(20),
    })
    .strict(),
  z.object({ type: z.literal('plot'), plot: buildingSchema.shape.plot }).strict(),
  z
    .object({ type: z.literal('footprint'), footprint: buildingSchema.shape.footprint })
    .strict(),
  z
    .object({
      type: z.literal('move'),
      x: z.number().min(0).max(200),
      y: z.number().min(0).max(200),
    })
    .strict(),
  z.object({ type: z.literal('rotate') }).strict(),
  z
    .object({ type: z.literal('level-add'), kind: z.enum(['upper', 'basement']) })
    .strict(),
  z.object({ type: z.literal('level-edit'), level: levelSchema }).strict(),
  z.object({ type: z.literal('level-copy'), id: z.string().min(1).max(80) }).strict(),
  z
    .object({
      type: z.literal('level-delete'),
      id: z.string().min(1).max(80),
      reassign: z.string().min(1).max(80).optional(),
    })
    .strict(),
  z.object({ type: z.literal('room'), levelId: z.string().min(1).max(80) }).strict(),
  z
    .object({
      type: z.literal('asset'),
      assetId: z.string().min(1).max(80),
      levelId: z.string().min(1).max(80),
      roomId: z.string().min(1).max(80).optional(),
    })
    .strict(),
  z.object({ type: z.literal('doorway'), roomId: z.string().min(1).max(80) }).strict(),
  z.object({ type: z.literal('delete-element'), id: z.string().min(1).max(80) }).strict(),
  z
    .object({
      type: z.literal('window'),
      roomId: z.string().min(1).max(80),
      wall: z.enum(['north', 'east', 'south', 'west']),
    })
    .strict(),
  z
    .object({
      type: z.literal('circulation'),
      kind: z.enum(['stair', 'ramp']),
      from: z.string().min(1).max(80),
      to: z.string().min(1).max(80),
    })
    .strict(),
  z.object({ type: z.literal('insert'), element: elementSchema }).strict(),
  z.object({ type: z.literal('element'), element: elementSchema }).strict(),
]);
export const buildingCommandSchema = z.union([
  singleBuildingCommandSchema,
  z
    .object({
      type: z.literal('batch'),
      commands: z.array(singleBuildingCommandSchema).min(1).max(100),
    })
    .strict(),
]);
export const buildingRequestSchema = z
  .object({
    projectId: z.string().min(1).max(80).optional(),
    revision: z.number().int().nonnegative(),
    command: buildingCommandSchema,
  })
  .strict();
export const commandDeliverySchema = buildingRequestSchema
  .extend({ id: z.string().min(1).max(80) })
  .strict();
export const commandReceiptSchema = z
  .object({
    id: z.string().min(1).max(80),
    revision: z.number().int().nonnegative(),
    error: z.string().max(2000),
  })
  .strict();

export const workspaceSyncSchema = z
  .object({
    file: projectFileSchema,
    projectId: z.string().min(1).max(80).optional(),
    revision: z.number().int().nonnegative(),
    readOnly: z.boolean(),
  })
  .strict();
export type SyncedWorkspace = z.infer<typeof workspaceSyncSchema>;

export const buildingRequestJsonSchema = z.toJSONSchema(buildingRequestSchema);
