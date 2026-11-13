export const mcpScopes = [
  {
    id: 'application',
    label: 'Application navigation',
    description: 'Pages, settings tabs, views and selection',
    writable: true,
  },
  {
    id: 'library',
    label: 'Project library',
    description: 'Local projects, creation, opening, saving and recoverable Trash',
    writable: true,
  },
  {
    id: 'project',
    label: 'Project & server',
    description: 'Project context and server metadata',
    writable: false,
  },
  {
    id: 'plot',
    label: 'Plot & site',
    description: 'Plot dimensions, setbacks and north',
    writable: true,
  },
  {
    id: 'building',
    label: 'Building',
    description: 'Footprint and whole-building transforms',
    writable: true,
  },
  {
    id: 'levels',
    label: 'Levels & floors',
    description: 'Floor hierarchy, elevations, copy and deletion',
    writable: true,
  },
  {
    id: 'spaces',
    label: 'Rooms & spaces',
    description: 'Room records and boundaries',
    writable: true,
  },
  {
    id: 'components',
    label: 'Components & furniture',
    description: 'Walls, roofs, slabs, furniture and fixtures',
    writable: true,
  },
  {
    id: 'assets',
    label: 'Asset catalog',
    description: 'Local asset catalog metadata; no source-file writes',
    writable: false,
  },
  {
    id: 'materials',
    label: 'Materials & finishes',
    description: 'Read material catalog; write instance finish assignments',
    writable: true,
  },
  {
    id: 'openings',
    label: 'Doors & windows',
    description: 'Hosted openings and their dimensions',
    writable: true,
  },
  {
    id: 'circulation',
    label: 'Stairs & ramps',
    description: 'Connections between floors',
    writable: true,
  },
  {
    id: 'relationships',
    label: 'Relationships',
    description: 'Attachments, hosts and boundaries',
    writable: true,
  },
  {
    id: 'reports',
    label: 'Quantities & issues',
    description: 'Derived quantities and schematic checks',
    writable: false,
  },
] as const;
export type McpScope = (typeof mcpScopes)[number]['id'];
export const allReadScopes: McpScope[] = mcpScopes
  .filter((s) => s.id !== 'application' && s.id !== 'library')
  .map((s) => s.id);
export const elementReadScopes: McpScope[] = [
  'spaces',
  'components',
  'openings',
  'circulation',
  'relationships',
];
export interface McpScopeGrant {
  read: boolean;
  write: boolean;
}
export interface McpPolicy {
  version: 1;
  scopes: Record<McpScope, McpScopeGrant>;
  disabledTools: string[];
}
export interface McpPolicyState {
  policy: McpPolicy;
  revision: number;
  error: string;
}
export interface McpToolPermission {
  name: string;
  description: string;
  mode: 'read' | 'write' | 'control';
  read: McpScope[];
  write: McpScope[];
  dynamic?: boolean;
}
// Project-library and app-navigation writes (create, rename, import, trash,
// page changes) reach beyond the open model, so a new policy leaves them off
// until the user opts in. Stored policies are never rewritten by this default.
const optInWriteScopes: McpScope[] = ['application', 'library'];
export function defaultMcpPolicy(): McpPolicy {
  const scopes = Object.fromEntries(
    mcpScopes.map((s) => [
      s.id,
      { read: true, write: s.writable && !optInWriteScopes.includes(s.id) },
    ]),
  ) as McpPolicy['scopes'];
  return { version: 1, scopes, disabledTools: [] };
}
// Every writable category on, including the opt-in ones: for an explicit
// "allow all" action, never for a policy created without a user choice.
export function allowAllMcpPolicy(): McpPolicy {
  const policy = defaultMcpPolicy();
  for (const id of optInWriteScopes) policy.scopes[id].write = true;
  return policy;
}
export function readOnlyMcpPolicy(): McpPolicy {
  const policy = defaultMcpPolicy();
  for (const scope of mcpScopes) policy.scopes[scope.id].write = false;
  return policy;
}
export function deniedMcpPolicy(): McpPolicy {
  const policy = readOnlyMcpPolicy();
  for (const scope of mcpScopes) policy.scopes[scope.id].read = false;
  return policy;
}
