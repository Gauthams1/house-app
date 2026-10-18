import { requestedReads } from './mcp-command-reads';
import { requestedScopes, elementCategory } from './mcp-command-scopes';
import { applyBuildingCommand } from '@house/project-model';
import type { ProjectFile, ModelElement, BuildingCommand } from '@house/project-model';
import type { McpScope } from '@house/desktop-bridge';
import { permissionState, policyUpdating } from './mcp-policy-state';
export function assertCommandPermission(
  command: BuildingCommand,
  before: ProjectFile,
): ProjectFile {
  if (policyUpdating())
    throw new Error('MCP permission update in progress. Try again after review.');
  if (command.type === 'batch')
    return command.commands.reduce(
      (file, next) => assertCommandPermission(next, file),
      before,
    );
  const required = requestedScopes(command, before),
    reads = requestedReads(command, before);
  assertScopes(required, reads);
  const after = applyBuildingCommand(before, command);
  assertScopes([...new Set([...required, ...affectedScopes(before, after)])], reads);
  return after;
}
function assertScopes(writes: McpScope[], reads: McpScope[]): void {
  const policy = permissionState().policy;
  const deniedReads = [...new Set([...reads, ...writes])].filter(
    (id) => !policy.scopes[id].read,
  );
  if (deniedReads.length)
    throw new Error(
      `MCP read access denied for command targets/dependencies: ${deniedReads.join(', ')}. No changes applied.`,
    );
  const denied = writes.filter((id) => !policy.scopes[id].write);
  if (denied.length)
    throw new Error(`MCP write access denied: ${denied.join(', ')}. No changes applied.`);
}

function affectedScopes(before: ProjectFile, after: ProjectFile): McpScope[] {
  const scopes = new Set<McpScope>();
  for (const [key, id] of [
    ['plot', 'plot'],
    ['footprint', 'building'],
    ['levels', 'levels'],
  ] as const) {
    if (changed(before.building?.[key], after.building?.[key])) scopes.add(id);
  }
  const old = new Map(before.elements.map((e) => [e.id, e]));
  const next = new Map(after.elements.map((e) => [e.id, e]));
  for (const id of new Set([...old.keys(), ...next.keys()]))
    elementScopes(old.get(id), next.get(id), scopes);
  return [...scopes];
}
function changed(a: unknown, b: unknown): boolean {
  return JSON.stringify(a) !== JSON.stringify(b);
}
function elementScopes(
  before: ModelElement | undefined,
  after: ModelElement | undefined,
  scopes: Set<McpScope>,
): void {
  if (!changed(before, after)) return;
  if (before) scopes.add(elementCategory(before));
  if (after) scopes.add(elementCategory(after));
  if (
    before &&
    after &&
    changed([before.material, before.finishes], [after.material, after.finishes])
  )
    scopes.add('materials');
  if (changed(relations(before), relations(after))) scopes.add('relationships');
}
function relations(e: ModelElement | undefined): unknown {
  return [
    e?.attachment,
    e?.roomId,
    e?.wallBindings,
    e?.opening,
    e?.circulation,
    e?.levelId,
  ];
}
