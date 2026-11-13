/**
 * Contract rules that the shipped surface does not meet yet, pinned so they cannot grow
 * and cannot linger: contract.test.ts fails on a NEW offender and on an entry that no
 * longer offends (delete it when the production fix lands). Nothing here is a pass.
 */
export interface Allowance {
  /** Tools the entry covers; omitted means any tool. */
  tools?: string[];
  /** Property names the entry covers; omitted means any property of those tools. */
  props?: string[];
  reason: string;
}
const names = (text: string): string[] => text.trim().split(/\s+/);

/** Tools whose listed inputSchema still carries a `$schema` marker (read tools do not). */
export const schemaMarkerGap = {
  reason:
    'The R2 read-tool contract strips $schema; app, command, write and proposal tools ' +
    'still emit raw z.toJSONSchema (mcp-app-tools.ts, mcp-write-tools.ts, mcp-tool-schema.ts, mcp-proposals.ts).',
  tools: names(`
    house_get_app_state house_list_projects house_export_project house_get_preferences
    house_update_preferences house_navigate house_open_project house_create_project
    house_rename_project house_trash_project house_restore_project house_save_project
    house_import_project house_set_view house_select_element house_history house_command
    house_set_plot house_set_footprint house_move_building house_rotate_building
    house_add_level house_update_level house_duplicate_level house_delete_level
    house_create_room house_place_asset house_add_door house_add_window
    house_update_element house_delete_element house_add_circulation house_add_stair
    house_add_ramp house_create_building house_preview_changes house_apply_changes
    house_discard_changes`),
};
/** `tool.property` pairs listed as required although the schema defaults them. */
export const defaultedRequiredGap = {
  reason:
    'App tool schemas are emitted in output mode (mcp-app-tools.ts), so a defaulted ' +
    'field reads as required; zod would accept the call without it.',
  pairs: [
    'house_create_project.template',
    ...names(`
      azimuth contact elevation environment exposure fov quality rotation sun
      texture`).map((p) => `house_update_preferences.${p}`),
  ].sort(),
};
const appTools = names(`
  house_update_preferences house_navigate house_open_project house_create_project
  house_rename_project house_trash_project house_restore_project house_import_project
  house_set_view house_select_element house_history`);

export const undescribedAllowed: Allowance[] = [
  {
    props: ['limit'],
    reason:
      'Paging cap is stated once in house_server_info (maxPage) and its conventions.',
  },
  {
    tools: ['house_get_openings', 'house_get_circulation'],
    props: ['kind'],
    reason:
      'Enum values (door|window, stair|ramp) name themselves; the tool description says so.',
  },
  {
    props: ['north', 'east', 'south', 'west'],
    reason:
      'Wall-side keys of wallBindings; sides are defined in house_server_info.coordinateFrame.',
  },
  {
    tools: appTools,
    reason:
      'KNOWN GAP: application tool inputs carry no field descriptions (one catalog line per tool).',
  },
  {
    tools: ['house_apply_changes', 'house_discard_changes'],
    reason: 'KNOWN GAP: proposal tool inputs carry no field descriptions.',
  },
];
/** Write tools with numeric inputs whose own description names no unit. */
export const unitsAllowed: Record<string, string> = {
  house_create_building: 'Inputs are floor counts, not lengths or angles.',
  house_import_project:
    'KNOWN GAP: units live on the nested field descriptions, not on the tool.',
  house_update_preferences:
    'KNOWN GAP: preference numbers (zoom, lineWeight, scale) state no unit.',
};
