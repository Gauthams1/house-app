export interface McpToolSummary {
  name: string;
  description: string;
  readOnly: boolean;
}
export interface ConnectionCheck {
  protocolVersion: string;
  tools: McpToolSummary[];
}
export interface ObservedClient {
  name: string;
  version: string;
  lastSeenAt: number;
}
export function parseConnectionCheck(value: unknown): ConnectionCheck {
  if (!value || typeof value !== 'object') throw new Error('Invalid MCP check');
  const v = value as Partial<ConnectionCheck>;
  if (
    typeof v.protocolVersion !== 'string' ||
    !Array.isArray(v.tools) ||
    v.tools.length > 200
  )
    throw new Error('Invalid MCP check');
  return { protocolVersion: v.protocolVersion, tools: v.tools.map(parseTool) };
}
function parseTool(value: unknown): McpToolSummary {
  if (!value || typeof value !== 'object') throw new Error('Invalid MCP tool');
  const t = value as Partial<McpToolSummary>;
  if (
    typeof t.name !== 'string' ||
    typeof t.description !== 'string' ||
    typeof t.readOnly !== 'boolean'
  )
    throw new Error('Invalid MCP tool');
  return {
    name: t.name.slice(0, 120),
    description: t.description.slice(0, 1000),
    readOnly: t.readOnly,
  };
}
export function parseObservedClients(value: unknown): ObservedClient[] {
  if (value === undefined) return [];
  if (!Array.isArray(value) || value.length > 8) throw new Error('Invalid MCP clients');
  return value.map(parseClient);
}
function parseClient(value: unknown): ObservedClient {
  if (!value || typeof value !== 'object') throw new Error('Invalid MCP client');
  const c = value as Partial<ObservedClient>;
  if (
    typeof c.name !== 'string' ||
    typeof c.version !== 'string' ||
    typeof c.lastSeenAt !== 'number' ||
    !Number.isFinite(c.lastSeenAt)
  )
    throw new Error('Invalid MCP client');
  return {
    name: c.name.slice(0, 80),
    version: c.version.slice(0, 80),
    lastSeenAt: c.lastSeenAt,
  };
}
