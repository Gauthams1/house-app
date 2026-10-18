import { mcpScopes } from './scopes';
import type { McpPolicy, McpScopeGrant, McpPolicyState } from './scopes';
import { mcpToolCatalog } from './catalog';
function record(value: unknown, keys: string[]): Record<string, unknown> {
  if (!value || typeof value !== 'object' || Array.isArray(value))
    throw new Error('Invalid MCP policy');
  const obj = value as Record<string, unknown>;
  if (Object.keys(obj).length !== keys.length || keys.some((k) => !Object.hasOwn(obj, k)))
    throw new Error('Invalid MCP policy fields');
  return obj;
}
export function parseMcpPolicy(value: unknown): McpPolicy {
  const p = record(value, ['version', 'scopes', 'disabledTools']);
  if (p['version'] !== 1) throw new Error('Unsupported MCP policy version');
  const scopes = record(
    migratedScopes(p['scopes']),
    mcpScopes.map((s) => s.id),
  );
  return {
    version: 1,
    scopes: Object.fromEntries(
      mcpScopes.map((s) => [s.id, grant(scopes[s.id], s.writable)]),
    ) as McpPolicy['scopes'],
    disabledTools: disabled(p['disabledTools']),
  };
}
function grant(value: unknown, writable: boolean): McpScopeGrant {
  const g = record(value, ['read', 'write']);
  if (typeof g['read'] !== 'boolean' || typeof g['write'] !== 'boolean')
    throw new Error('Invalid MCP read/write grant');
  if (g['write'] && !writable) throw new Error('This category has no write operation');
  return { read: g['read'], write: g['write'] };
}
function disabled(value: unknown): string[] {
  if (!Array.isArray(value) || value.length > mcpToolCatalog.length)
    throw new Error('Invalid hidden tool list');
  const known = new Set(mcpToolCatalog.map((t) => t.name));
  if (
    value.some((name) => typeof name !== 'string' || !known.has(name)) ||
    new Set(value).size !== value.length
  )
    throw new Error('Unknown/duplicate hidden tool');
  return (value as string[]).slice();
}
export function parseMcpPolicyState(value: unknown): McpPolicyState {
  const s = record(value, ['policy', 'revision', 'error']);
  if (
    !Number.isSafeInteger(s['revision']) ||
    Number(s['revision']) < 0 ||
    typeof s['error'] !== 'string'
  )
    throw new Error('Invalid MCP policy state');
  return {
    policy: parseMcpPolicy(s['policy']),
    revision: Number(s['revision']),
    error: s['error'],
  };
}
export function parseMcpPolicyUpdate(value: unknown): {
  policy: McpPolicy;
  revision: number;
} {
  const u = record(value, ['policy', 'revision']);
  if (!Number.isSafeInteger(u['revision']) || Number(u['revision']) < 0)
    throw new Error('Invalid MCP policy revision');
  return { policy: parseMcpPolicy(u['policy']), revision: Number(u['revision']) };
}

function migratedScopes(value: unknown): unknown {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return value;
  const old = value as Record<string, unknown>;
  if (Object.hasOwn(old, 'application') || Object.hasOwn(old, 'library')) return value;
  return {
    ...old,
    application: { read: false, write: false },
    library: { read: false, write: false },
  };
}
