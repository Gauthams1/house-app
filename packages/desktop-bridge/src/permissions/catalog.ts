import { mcpAppCatalog } from './app-catalog';
import { allReadScopes } from './scopes';
import type { McpToolPermission, McpPolicy } from './scopes';
import { mcpReadCatalog, mcpLegacyCatalog } from './read-catalog';
import { mcpWriteCatalog } from './write-catalog';
export const mcpToolCatalog: McpToolPermission[] = [
  ...mcpAppCatalog,
  ...mcpLegacyCatalog,
  ...mcpReadCatalog,
  ...mcpWriteCatalog,
  {
    name: 'house_command',
    description: 'Generic command/batch; actual affected write categories are enforced',
    mode: 'write',
    read: [],
    write: [],
    dynamic: true,
  },
  {
    name: 'house_preview_changes',
    description:
      'Preview includes full before/after documents: all reads and proposed write categories required',
    mode: 'read',
    read: allReadScopes,
    write: [],
    dynamic: true,
  },
  {
    name: 'house_apply_changes',
    description: 'Apply an exact proposal; actual affected categories checked again',
    mode: 'write',
    read: [],
    write: [],
    dynamic: true,
  },
  {
    name: 'house_discard_changes',
    description: 'Discard a staged proposal; does not edit the document',
    mode: 'control',
    read: [],
    write: [],
  },
];
export function mcpToolReason(tool: McpToolPermission, policy: McpPolicy): string {
  if (policy.disabledTools.includes(tool.name))
    return 'Hidden by this tool’s exposure switch';
  const read = [...new Set([...tool.read, ...tool.write])].filter(
    (id) => !policy.scopes[id].read,
  );
  if (read.length) return `Read access denied: ${read.join(', ')}`;
  const write = tool.write.filter((id) => !policy.scopes[id].write);
  if (write.length) return `Write access denied: ${write.join(', ')}`;
  if (tool.dynamic && !Object.values(policy.scopes).some((s) => s.write))
    return 'No write category is permitted';
  return '';
}
export function mcpToolAllowed(name: string, policy: McpPolicy): boolean {
  const tool = mcpToolCatalog.find((t) => t.name === name);
  return !!tool && !mcpToolReason(tool, policy);
}

export function mcpToolGroup(tool: McpToolPermission): import('./scopes').McpScope {
  if (tool.name === 'house_get_relationships') return 'relationships';
  if (tool.name === 'house_get_issues' || tool.name === 'house_get_metrics')
    return 'reports';
  if (tool.name === 'house_create_building') return 'building';
  if (
    [
      'house_get_element',
      'house_list_elements',
      'house_update_element',
      'house_delete_element',
    ].includes(tool.name)
  )
    return 'components';
  return tool.write[0] ?? tool.read[0] ?? 'project';
}
