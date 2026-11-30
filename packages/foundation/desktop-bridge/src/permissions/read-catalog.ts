import { allReadScopes, elementReadScopes } from './scopes';
import type { McpScope, McpToolPermission } from './scopes';
function read(name: string, description: string, read: McpScope[]): McpToolPermission {
  return { name, description, mode: 'read', read, write: [] };
}
export const mcpReadCatalog: McpToolPermission[] = [
  read(
    'house_server_info',
    'Read coordinate frame, conventions, limits, active levels and permitted tool names',
    ['project'],
  ),
  read(
    'house_get_project',
    'Read the entire project: requires every read category',
    allReadScopes,
  ),
  read('house_get_building', 'Read plot, footprint and level hierarchy', [
    'building',
    'plot',
    'levels',
  ]),
  read('house_get_plot', 'Read measured plot, setbacks, north, area and coverage', [
    'plot',
  ]),
  read('house_list_levels', 'Read paginated levels and elevations', ['levels']),
  read('house_get_level', 'Read one level by ID', ['levels']),
  read('house_list_rooms', 'Read floor-scoped rooms with area and level elevation', [
    'spaces',
  ]),
  read('house_get_room', 'Read one room by ID', ['spaces']),
  read(
    'house_list_elements',
    'Read all element types: requires all element read categories',
    elementReadScopes,
  ),
  read(
    'house_get_element',
    'Read any element by ID: requires all element read categories',
    elementReadScopes,
  ),
  read('house_list_assets', 'Search all catalog assets, including material metadata', [
    'assets',
    'materials',
  ]),
  read('house_get_asset', 'Read any catalog item by ID, including materials', [
    'assets',
    'materials',
  ]),
  read('house_list_materials', 'Search catalog finishes', ['materials']),
  read('house_get_material', 'Read one catalog finish', ['materials']),
  read('house_get_openings', 'Read floor-scoped doors and windows', ['openings']),
  read('house_get_circulation', 'Read stairs, ramps and floor links', ['circulation']),
  read(
    'house_get_issues',
    'Read schematic issues (severity, code) with the checks run and not run; not an approval; requires full model read access',
    allReadScopes,
  ),
  read(
    'house_get_relationships',
    'Read typed incoming and outgoing model relationships',
    elementReadScopes,
  ),
  read(
    'house_get_metrics',
    'Read derived plot, footprint, floor-area and glazing metrics with basis and limits',
    ['reports', 'plot', 'levels', 'spaces', 'openings', 'materials'],
  ),
  read('house_get_quantities', 'Read physical wall quantities and assumptions', [
    'reports',
    'spaces',
    'components',
    'openings',
    'materials',
  ]),
];
export const mcpLegacyCatalog: McpToolPermission[] = [
  read(
    'house_project',
    'Compatibility: complete project and revision; all read categories required',
    allReadScopes,
  ),
  read('house_assets', 'Compatibility: full local asset/material catalog', [
    'assets',
    'materials',
  ]),
  read('house_building', 'Compatibility: plot, footprint and levels', [
    'building',
    'plot',
    'levels',
  ]),
];
