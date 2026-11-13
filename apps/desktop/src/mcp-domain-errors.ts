import type { ProjectFile } from '@house/project-model';
import { ToolError, isZodError, toolError } from './mcp-errors';
import type { ToolErrorCode } from './mcp-errors';
import { flattenZodError } from './mcp-zod-errors';
type Command = { type: string } & Record<string, unknown>;
type Kind = 'room' | 'level' | 'element';
interface Rule {
  match: RegExp;
  code: ToolErrorCode;
  kind?: Kind;
  tool?: string;
  when?: (command: Command, ids: string[]) => boolean;
  hint: (subject: string) => string;
}
const MAX_IDS = 20;
// Messages thrown by applyBuildingCommand, written for the GUI; a drift test pins them.
const rules: Rule[] = [
  {
    match: /^Select (an existing room|a room first)/,
    code: 'NOT_FOUND',
    kind: 'room',
    tool: 'house_list_rooms',
    hint: (s) => `${s} matches no room.`,
  },
  {
    match: /^Choose a local catalog model/,
    code: 'NOT_FOUND',
    tool: 'house_list_assets',
    hint: (s) => `${s} is not a placeable catalog asset.`,
  },
  {
    match: /^(Floor not found|Choose another existing floor)/,
    code: 'NOT_FOUND',
    kind: 'level',
    tool: 'house_list_levels',
    hint: (s) => `${s} matches no level.`,
  },
  {
    match: /^Ground floor must remain/,
    code: 'NOT_FOUND',
    kind: 'level',
    tool: 'house_list_levels',
    when: (c, ids) => !ids.includes(String(c['id'])),
    hint: (s) => `${s} matches no level.`,
  },
  {
    match: /^Element no longer exists/,
    code: 'NOT_FOUND',
    kind: 'element',
    tool: 'house_list_elements',
    hint: (s) => `${s} matches no element.`,
  },
  {
    match: /^Choose an architectural element/,
    code: 'INVALID_ARGUMENTS',
    hint: () =>
      'insert accepts only kind component or void; use the named tools for rooms.',
  },
  {
    match: /^Set up (the building|the plot) first/,
    code: 'COMMAND_REJECTED',
    hint: () => 'The project has no building yet. Send house_create_building first.',
  },
];
function subject(command: Command): string {
  const element = command['element'] as { id?: string } | undefined;
  for (const key of ['roomId', 'assetId', 'levelId', 'id', 'from']) {
    const value = command[key];
    if (typeof value === 'string') return `${key} "${value}"`;
  }
  return element?.id ? `element id "${element.id}"` : 'The target id';
}
function knownIds(kind: Kind | undefined, file: ProjectFile): string[] {
  if (kind === 'level') return file.building?.levels.map((l) => l.id) ?? [];
  if (!kind) return [];
  const rooms = kind === 'room';
  return file.elements.filter((e) => !rooms || e.kind === 'room').map((e) => e.id);
}
function failure(
  rule: Rule,
  command: Command,
  message: string,
  file: ProjectFile,
): ToolError {
  const ids = knownIds(rule.kind, file).slice(0, MAX_IDS);
  const listed = rule.kind
    ? ids.length
      ? ` Valid ids: ${ids.join(', ')}.`
      : ' None exist yet.'
    : '';
  const call = rule.tool ? ` List them with ${rule.tool}.` : '';
  return toolError({
    code: rule.code,
    message: `${command.type}: ${message}`,
    hint: `${rule.hint(subject(command))}${listed}${call}`,
    ...(rule.kind ? { valid: ids } : {}),
  });
}
// Wraps a model-rule failure from applyBuildingCommand; `file` is the model it ran on.
export function domainError(
  error: unknown,
  command: Command,
  file: ProjectFile,
): ToolError {
  if (error instanceof ToolError) return error;
  if (isZodError(error))
    return toolError({
      code: 'COMMAND_REJECTED',
      message: `${command.type} would make the model invalid: ${flattenZodError(error).lines.join('; ')}.`,
      hint: 'No changes were applied. Read the element or level and send valid values.',
    });
  const text = error instanceof Error ? error.message : 'Command rejected.';
  const ids = knownIds('level', file);
  const rule = rules.find((r) => r.match.test(text) && (r.when?.(command, ids) ?? true));
  if (rule) return failure(rule, command, text, file);
  return toolError({
    code: 'COMMAND_REJECTED',
    message: `${command.type}: ${text}`,
    hint: 'No changes were applied. Read the model and adjust.',
  });
}
