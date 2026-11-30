import { topologyCommandSchema } from '../topology/schema';
import { attachCommandSchema, detachCommandSchema } from '../relationships/schema';
import { projectFileSchema } from '../project-file';
import { z } from 'zod';
import { buildingSchema, levelSchema, siteSchema } from './building-schema';
import { elementSchema } from '../element-schema';
const id = z.string().min(1).max(80);
const levelId = id.describe('Existing level id, e.g. G, L1, B1.');
const roomId = id.describe('Existing room id, e.g. R1.');
const wallSide = z
  .enum(['north', 'east', 'south', 'west'])
  .describe('Room-local side: north is local y=0, not compass north.');
const fullElement = elementSchema.describe(
  'Complete element; read it first and change only what you need.',
);
export const singleBuildingCommandSchema = z.discriminatedUnion('type', [
  topologyCommandSchema,
  attachCommandSchema,
  detachCommandSchema,
  z.object({ type: z.literal('initialize') }).strict(),
  z
    .object({
      type: z.literal('new'),
      upper: z.number().int().min(0).max(20).describe('Upper floors above ground.'),
      basements: z
        .number()
        .int()
        .min(0)
        .max(20)
        .describe('Basement floors below ground.'),
    })
    .strict(),
  z.object({ type: z.literal('plot'), plot: buildingSchema.shape.plot }).strict(),
  z.object({ type: z.literal('site'), site: siteSchema }).strict(),
  z
    .object({ type: z.literal('footprint'), footprint: buildingSchema.shape.footprint })
    .strict(),
  z
    .object({
      type: z.literal('move'),
      x: z.number().min(0).max(200).describe('Absolute new footprint x in plot, metres.'),
      y: z.number().min(0).max(200).describe('Absolute new footprint y in plot, metres.'),
    })
    .strict(),
  z.object({ type: z.literal('rotate') }).strict(),
  z
    .object({
      type: z.literal('level-add'),
      kind: z
        .enum(['upper', 'basement'])
        .describe('Adds above the top or below the lowest.'),
    })
    .strict(),
  z.object({ type: z.literal('level-edit'), level: levelSchema }).strict(),
  z
    .object({
      type: z.literal('level-copy'),
      id: levelId.describe('Level id to copy onto a new upper level.'),
    })
    .strict(),
  z
    .object({
      type: z.literal('level-delete'),
      id: levelId.describe('Level id to delete; ground G cannot be deleted.'),
      reassign: levelId
        .optional()
        .describe('Move its elements to this level instead of deleting them.'),
    })
    .strict(),
  z.object({ type: z.literal('room'), levelId }).strict(),
  z
    .object({
      type: z.literal('asset'),
      assetId: id.describe('Catalog asset id from house_list_assets.'),
      levelId,
      roomId: roomId.optional().describe('Room to place it in; centres on that room.'),
    })
    .strict(),
  z.object({ type: z.literal('doorway'), roomId }).strict(),
  z
    .object({
      type: z.literal('delete-element'),
      id: id.describe('Element id; hosted doors/windows of a room go with it.'),
    })
    .strict(),
  z
    .object({
      type: z.literal('window'),
      roomId,
      wall: wallSide,
    })
    .strict(),
  z
    .object({
      type: z.literal('circulation'),
      kind: z.enum(['stair', 'ramp']).describe('Vertical link type.'),
      from: levelId.describe('Start level id.'),
      to: levelId.describe('Adjacent level id (next level up or down by elevation).'),
    })
    .strict(),
  z.object({ type: z.literal('insert'), element: fullElement }).strict(),
  z.object({ type: z.literal('element'), element: fullElement }).strict(),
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
    projectId: id.optional().describe('Active project id guard; omit to accept.'),
    revision: z
      .number()
      .int()
      .nonnegative()
      .describe('Document revision from your latest read; stale values are rejected.'),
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

const changedIds = z.array(z.string().min(1).max(80)).max(100);
const idChanges = {
  created: changedIds.describe('Ids that did not exist before the write.'),
  changed: changedIds.describe('Ids whose value differs, including side effects.'),
  deleted: changedIds.describe('Ids removed by the write, including cascades.'),
};
// What a write changed: element ids, level ids and totals (lists cap at 100 ids).
export const writeChangesSchema = z
  .object({
    ...idChanges,
    levels: z
      .object({
        created: z.array(z.string().max(80)).describe('Level ids created, e.g. L1.'),
        changed: z.array(z.string().max(80)).describe('Level ids edited.'),
        deleted: z.array(z.string().max(80)).describe('Level ids removed.'),
      })
      .strict(),
    counts: z
      .object({
        created: z.number().int().nonnegative(),
        changed: z.number().int().nonnegative(),
        deleted: z.number().int().nonnegative(),
      })
      .strict()
      .describe('Full totals; the id lists above stop at 100 each.'),
    truncated: z.boolean().describe('True when an id list was cut at 100.'),
  })
  .strict();
export type WriteChanges = z.infer<typeof writeChangesSchema>;
// MCP-facing result of an accepted write. `id` is the delivery id, kept for older
// clients; it never names an element.
export const commandResultSchema = commandReceiptSchema
  .extend({ deliveryId: z.string().min(1).max(80), ...writeChangesSchema.shape })
  .strict();
export type CommandResultData = z.infer<typeof commandResultSchema>;

export const workspaceSyncSchema = z
  .object({
    file: projectFileSchema,
    projectId: z.string().min(1).max(80).optional(),
    revision: z.number().int().nonnegative(),
    readOnly: z.boolean(),
  })
  .strict();
export type SyncedWorkspace = z.infer<typeof workspaceSyncSchema>;

// Shared sub-schemas (the command union appears twice, in a batch) become $defs.
export const buildingRequestJsonSchema = z.toJSONSchema(buildingRequestSchema, {
  reused: 'ref',
});
