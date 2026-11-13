import { z } from 'zod';
import { appCommandSchema } from '@house/project-model';
import { mcpToolCatalog } from '@house/desktop-bridge';
const aliases: Record<string, string> = {
  house_update_preferences: 'preferences',
  house_navigate: 'navigate',
  house_open_project: 'project-open',
  house_create_project: 'project-create',
  house_rename_project: 'project-rename',
  house_trash_project: 'project-trash',
  house_restore_project: 'project-restore',
  house_save_project: 'project-save',
  house_import_project: 'project-import',
  house_set_view: 'view',
  house_select_element: 'select',
  house_history: 'history',
};
// View state only: these never change the document or saved data.
const viewTools = new Set(['house_navigate', 'house_set_view', 'house_select_element']);
function aliasSchema(type: string): z.ZodObject {
  const shape = appCommandSchema.options.find((s) => s.shape.type.value === type)?.shape;
  if (!shape) throw new Error('Unknown application command');
  const fields = Object.fromEntries(
    Object.entries(shape).filter(([key]) => key !== 'type'),
  );
  return z.strictObject({
    ...fields,
    revision: z
      .number()
      .int()
      .nonnegative()
      .describe('App revision from house_get_app_state, not the document revision.'),
  });
}
export const appTools = [
  ...[
    'house_get_app_state',
    'house_list_projects',
    'house_export_project',
    'house_get_preferences',
  ].map((name) => tool(name, z.strictObject({}))),
  ...Object.entries(aliases).map(([name, type]) => tool(name, aliasSchema(type))),
];
function tool(name: string, schema: z.ZodObject): object {
  return {
    name,
    description: mcpToolCatalog.find((t) => t.name === name)?.description,
    inputSchema: z.toJSONSchema(schema),
    annotations: {
      readOnlyHint: !aliases[name],
      destructiveHint: !!aliases[name] && !viewTools.has(name),
      openWorldHint: false,
    },
  };
}
export function applicationRequest(name: string, value: unknown): unknown {
  const type = aliases[name];
  if (!type) return undefined;
  const { revision, ...args } = aliasSchema(type).parse(value);
  return { revision, command: appCommandSchema.parse({ ...args, type }) };
}
