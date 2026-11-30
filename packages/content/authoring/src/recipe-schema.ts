import { buildingCommandSchema, elementSchema } from '@house/project-model';
import { z } from 'zod';

const patch = elementSchema
  .omit({ id: true })
  .partial()
  .describe('Fields applied to the element a place command created.');

/** Run one raw building command, exactly as the UI or MCP would send it. */
const commandOp = z
  .object({ op: z.literal('command'), command: buildingCommandSchema })
  .strict();

/**
 * Place with a building command (room, asset, doorway, window, circulation),
 * then edit the new element, as a person does: place, then adjust. `ref` is a
 * local name other ops can use; the runner maps it to the generated element id.
 */
const placeOp = z
  .object({
    op: z.literal('place'),
    ref: z.string().min(1).max(80),
    command: buildingCommandSchema,
    set: patch.optional(),
  })
  .strict();

/** Insert an architectural component (wall, slab, roof, planting...) with an explicit id. */
const insertOp = z.object({ op: z.literal('insert'), element: elementSchema }).strict();

export const opSchema = z.discriminatedUnion('op', [commandOp, placeOp, insertOp]);
export const stepSchema = z
  .object({
    id: z.string().min(1).max(60),
    label: z.string().min(1).max(120),
    ops: z.array(opSchema).min(1),
  })
  .strict();
export const recipeSchema = z
  .object({
    version: z.literal(1),
    name: z.string().trim().min(1).max(120),
    start: z.literal('blank').describe('Start from an empty building.'),
    steps: z.array(stepSchema).min(1),
  })
  .strict();

export type Op = z.infer<typeof opSchema>;
export type Step = z.infer<typeof stepSchema>;
export type Recipe = z.infer<typeof recipeSchema>;
