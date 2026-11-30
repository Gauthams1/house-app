import type { McpScope, McpToolPermission } from './scopes';
function write(
  name: string,
  description: string,
  write: McpScope[],
  read: McpScope[] = [],
): McpToolPermission {
  return { name, description, mode: 'write', read, write };
}
export const mcpWriteCatalog: McpToolPermission[] = [
  write('house_set_plot', 'Update plot and setbacks', ['plot']),
  write('house_set_footprint', 'Update the house footprint', ['building']),
  write(
    'house_move_building',
    'Move the building; affected component permissions also checked',
    ['building'],
  ),
  write('house_rotate_building', 'Rotate the building and dependents', ['building']),
  write('house_add_level', 'Create an upper floor or basement', ['levels']),
  write('house_update_level', 'Change level name, elevation or height', ['levels']),
  write(
    'house_duplicate_level',
    'Copy a level and its contents; dependent permissions also checked',
    ['levels'],
  ),
  write(
    'house_delete_level',
    'Delete/reassign a level; dependent permissions also checked',
    ['levels'],
  ),
  write(
    'house_create_room',
    'Create a room; explicit boundary permissions also checked',
    ['spaces'],
    ['building', 'levels'],
  ),
  write(
    'house_place_asset',
    'Place a catalog furniture instance',
    ['components'],
    ['assets', 'levels'],
  ),
  write('house_add_door', 'Create a hosted door', ['openings'], ['spaces']),
  write('house_add_window', 'Create a hosted window', ['openings'], ['spaces']),
  {
    ...write(
      'house_update_element',
      'Update one element; actual affected categories checked',
      [],
    ),
    dynamic: true,
  },
  {
    ...write(
      'house_delete_element',
      'Delete one element; every affected category checked',
      [],
    ),
    dynamic: true,
  },
  write(
    'house_add_circulation',
    'Create a link between levels',
    ['circulation'],
    ['levels'],
  ),
  write('house_add_stair', 'Create a stair between levels', ['circulation'], ['levels']),
  write('house_add_ramp', 'Create a ramp between levels', ['circulation'], ['levels']),
  {
    ...write(
      'house_create_building',
      'Replace the building model; every affected category checked',
      [],
    ),
    dynamic: true,
  },
];
