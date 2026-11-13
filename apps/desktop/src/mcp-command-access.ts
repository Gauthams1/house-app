import { requestedReads } from './mcp-command-reads';
import { requestedScopes, elementCategory } from './mcp-command-scopes';
import { applyBuildingCommand } from '@house/project-model';
import type {
  ProjectFile,
  ModelElement,
  BuildingCommand,
  SingleBuildingCommand,
} from '@house/project-model';
import type { McpScope } from '@house/desktop-bridge';
import { permissionState, policyUpdating } from './mcp-policy-state';
import { ToolError, toolError } from './mcp-errors';
import { domainError } from './mcp-domain-errors';
import { assertBatchBudget } from './mcp-batch-budget';
export function assertCommandPermission(
  command: BuildingCommand,
  before: ProjectFile,
): ProjectFile {
  if (policyUpdating())
    throw toolError({
      code: 'WRITE_BUSY',
      message: 'MCP permission update in progress.',
      hint: 'Retry in a few seconds, after the user finishes reviewing permissions.',
    });
  if (command.type === 'batch') {
    assertBatchBudget(before, command.commands);
    return command.commands.reduce(batchStep, before);
  }
  const required = requestedScopes(command, before),
    reads = requestedReads(command, before);
  assertScopes(required, reads);
  const after = applyChecked(before, command);
  assertScopes([...new Set([...required, ...affectedScopes(before, after)])], reads);
  return after;
}
function applyChecked(before: ProjectFile, command: BuildingCommand): ProjectFile {
  try {
    return applyBuildingCommand(before, command);
  } catch (error) {
    throw domainError(error, command, before);
  }
}
function batchStep(
  file: ProjectFile,
  next: SingleBuildingCommand,
  index: number,
): ProjectFile {
  try {
    return assertCommandPermission(next, file);
  } catch (error) {
    if (!(error instanceof ToolError)) throw error;
    const { detail } = error;
    throw new ToolError({
      ...detail,
      message: `Batch rejected, nothing applied: commands[${String(index)}] (${next.type}): ${detail.message}`,
    });
  }
}
function assertScopes(writes: McpScope[], reads: McpScope[]): void {
  const policy = permissionState().policy;
  const deniedReads = [...new Set([...reads, ...writes])].filter(
    (id) => !policy.scopes[id].read,
  );
  if (deniedReads.length)
    throw denied(
      `MCP read access denied for command targets/dependencies: ${deniedReads.join(', ')}. No changes applied.`,
    );
  const refused = writes.filter((id) => !policy.scopes[id].write);
  if (refused.length)
    throw denied(`MCP write access denied: ${refused.join(', ')}. No changes applied.`);
}
function denied(message: string): ToolError {
  return toolError({
    code: 'PERMISSION_DENIED',
    message,
    hint: 'Ask the user to enable these categories in Settings > Connections > Tool permissions; retrying will not help.',
  });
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
