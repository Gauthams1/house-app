import { z } from 'zod';
import { singleBuildingCommandSchema } from '@house/project-model';
import { writeDescriptions } from './mcp-write-docs';
interface Alias {
  type: string;
  defaults?: Record<string, string>;
}
const aliases: Record<string, Alias> = {
  house_set_plot: { type: 'plot' },
  house_set_footprint: { type: 'footprint' },
  house_move_building: { type: 'move' },
  house_rotate_building: { type: 'rotate' },
  house_add_level: { type: 'level-add' },
  house_update_level: { type: 'level-edit' },
  house_duplicate_level: { type: 'level-copy' },
  house_delete_level: { type: 'level-delete' },
  house_create_room: { type: 'room' },
  house_place_asset: { type: 'asset' },
  house_add_door: { type: 'doorway' },
  house_add_window: { type: 'window' },
  house_update_element: { type: 'element' },
  house_delete_element: { type: 'delete-element' },
  house_add_circulation: { type: 'circulation' },
  house_add_stair: { type: 'circulation', defaults: { kind: 'stair' } },
  house_add_ramp: { type: 'circulation', defaults: { kind: 'ramp' } },
  house_create_building: { type: 'new' },
};
function commandSchema(alias: Alias): z.ZodObject {
  const option = singleBuildingCommandSchema.options.find(
    (s): boolean => s.shape.type.value === alias.type,
  );
  if (!option) throw new Error('Unknown command type');
  const excluded = new Set(['type', ...Object.keys(alias.defaults ?? {})]);
  const shape: Record<string, z.ZodType> = Object.fromEntries(
    Object.entries(option.shape).filter(([key]): boolean => !excluded.has(key)),
  );
  return z.strictObject({
    ...shape,
    projectId: z.string().min(1).max(80).optional().describe('Active project id guard.'),
    revision: z
      .number()
      .int()
      .nonnegative()
      .describe('Document revision from your latest read; stale values are rejected.'),
  });
}
export const writeTools = Object.entries(aliases).map(([name, type]): object => ({
  name,
  description: writeDescriptions[name],
  inputSchema: z.toJSONSchema(commandSchema(type)),
  annotations: { readOnlyHint: false, destructiveHint: true, openWorldHint: false },
}));
export function namedWriteRequest(name: string, value: unknown): unknown {
  const alias = aliases[name];
  if (!alias) return undefined;
  const { revision, projectId, ...args } = commandSchema(alias).parse(value);
  return {
    revision,
    ...(projectId ? { projectId } : {}),
    command: singleBuildingCommandSchema.parse({
      ...alias.defaults,
      ...args,
      type: alias.type,
    }),
  };
}
