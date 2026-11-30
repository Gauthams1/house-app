import { allReadScopes } from './scopes';
import type { McpToolPermission, McpScope } from './scopes';
function entry(
  name: string,
  description: string,
  scope: McpScope,
  write = false,
): McpToolPermission {
  return {
    name,
    description,
    mode: write ? 'write' : 'read',
    read: [scope],
    write: write ? [scope] : [],
  };
}
export const mcpAppCatalog: McpToolPermission[] = [
  entry(
    'house_get_preferences',
    'Read display, units and rendering preferences; no credentials or access grants',
    'application',
  ),
  entry(
    'house_update_preferences',
    'Update display, units and rendering preferences; cannot change roles, storage or permissions',
    'application',
    true,
  ),
  entry(
    'house_get_app_state',
    'Read app page, view, selection and active project; no credentials',
    'application',
  ),
  entry(
    'house_list_projects',
    'List local saved project summaries, including recoverable Trash',
    'library',
  ),
  {
    ...entry(
      'house_export_project',
      'Read the active project as portable JSON; does not open a file dialog',
      'library',
    ),
    read: ['library', ...allReadScopes],
  },
  entry(
    'house_navigate',
    'Navigate Home, Design or a named Settings tab',
    'application',
    true,
  ),
  entry(
    'house_open_project',
    'Save current local state and open a saved project by ID',
    'library',
    true,
  ),
  entry(
    'house_create_project',
    'Create and open a blank, default or reference-villa project',
    'library',
    true,
  ),
  entry(
    'house_rename_project',
    'Rename an existing local project by ID',
    'library',
    true,
  ),
  entry(
    'house_trash_project',
    'Move a project to recoverable Trash; source assets untouched',
    'library',
    true,
  ),
  entry('house_restore_project', 'Restore a project from Trash', 'library', true),
  entry(
    'house_save_project',
    'Persist the active project in the local library without a dialog',
    'library',
    true,
  ),
  entry(
    'house_import_project',
    'Validate portable JSON and create a new local project; never overwrite another',
    'library',
    true,
  ),
  entry(
    'house_set_view',
    'Choose plan or 3D and optionally an existing floor',
    'application',
    true,
  ),
  entry(
    'house_select_element',
    'Select an existing element and its floor, or clear selection',
    'application',
    true,
  ),
  {
    ...entry(
      'house_history',
      'Undo or redo a model edit; requires all model writes and editing grant',
      'application',
      true,
    ),
    read: ['application', ...allReadScopes],
    write: [
      'application',
      'plot',
      'building',
      'levels',
      'spaces',
      'components',
      'materials',
      'openings',
      'circulation',
      'relationships',
    ],
  },
];
