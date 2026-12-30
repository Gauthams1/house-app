import {
  allReadScopes,
  mcpScopes,
  mcpToolAllowed,
  mcpToolCatalog,
} from '@house/desktop-bridge';
import type { McpPolicy, McpScope, McpToolPermission } from '@house/desktop-bridge';
type Mode = 'read' | 'write';
export const accessNames: Record<McpToolPermission['mode'], string> = {
  read: 'Read and preview',
  write: 'Write',
  control: 'Manage proposals',
};
/** `house_get_preferences` as people read it: Get preferences. */
export function toolTitle(name: string): string {
  const words = name.replace(/^house_/, '').replaceAll('_', ' ');
  return words.charAt(0).toUpperCase() + words.slice(1);
}
const writable = new Set(mcpScopes.filter((s) => s.writable).map((s): McpScope => s.id));
/** Categories of the model itself, without the app and the list of projects. */
const model: Record<Mode, McpScope[]> = {
  read: allReadScopes,
  write: allReadScopes.filter((id) => writable.has(id)),
};
function categoryNames(ids: McpScope[], mode: Mode): string {
  const whole = model[mode].every((id) => ids.includes(id));
  const named = whole ? ids.filter((id) => !allReadScopes.includes(id)) : ids;
  const names = mcpScopes.filter((s) => named.includes(s.id)).map((s) => s.label);
  return [...names, ...(whole ? ['every model category'] : [])].join(', ');
}
/** Whoever writes a category also reads it. */
const reads = (tool: McpToolPermission): McpScope[] => [
  ...new Set([...tool.read, ...tool.write]),
];
/** Whether the tool can be used under these permissions, and if not, what stops it. */
export function toolState(tool: McpToolPermission, policy: McpPolicy): string {
  if (policy.disabledTools.includes(tool.name)) return 'Off';
  const closed = (ids: McpScope[], mode: Mode): McpScope[] =>
    ids.filter((id) => !policy.scopes[id][mode]);
  const read = closed(reads(tool), 'read');
  if (read.length) return `Blocked: Read is off for ${categoryNames(read, 'read')}`;
  const write = closed(tool.write, 'write');
  if (write.length) return `Blocked: Write is off for ${categoryNames(write, 'write')}`;
  const none = Object.values(policy.scopes).every((scope) => !scope.write);
  return tool.dynamic && none ? 'Blocked: Write is off for every category' : 'On';
}
/** The categories a tool needs. Changing the model needs edit permission as well. */
export function toolNeeds(tool: McpToolPermission): string {
  if (tool.mode === 'control') return 'Needs no category';
  const edits =
    tool.mode === 'write' && changesModel(tool) ? ', and edit permission' : '';
  if (!reads(tool).length) return `Needs Read and Write on what it changes${edits}`;
  const read = categoryNames(reads(tool), 'read');
  const write = categoryNames(tool.write, 'write');
  if (read === write) return `Needs Read and Write: ${read}${edits}`;
  const also = tool.dynamic ? '. Write on what it proposes' : '';
  return `Needs Read: ${read}${write && `. Write: ${write}`}${also}${edits}`;
}
const changesModel = (tool: McpToolPermission): boolean =>
  Boolean(tool.dynamic) || tool.write.some((id) => allReadScopes.includes(id));
export function toolsOn(policy: McpPolicy): string {
  const on = mcpToolCatalog.filter((tool) => mcpToolAllowed(tool.name, policy));
  return `${String(on.length)} of ${String(mcpToolCatalog.length)}`;
}
/** How many switches two sets of permissions differ in. */
export function policyChanges(saved: McpPolicy, draft: McpPolicy): number {
  const grants = mcpScopes.flatMap(({ id }) =>
    (['read', 'write'] as const).filter(
      (mode) => saved.scopes[id][mode] !== draft.scopes[id][mode],
    ),
  );
  const only = (here: string[], there: string[]): number =>
    here.filter((name) => !there.includes(name)).length;
  const [before, after] = [saved.disabledTools, draft.disabledTools];
  return grants.length + only(before, after) + only(after, before);
}
export function withGrant(
  policy: McpPolicy,
  [id, mode]: [id: McpScope, mode: Mode],
  value: boolean,
): McpPolicy {
  const grant = { ...policy.scopes[id], [mode]: value };
  return { ...policy, scopes: { ...policy.scopes, [id]: grant } };
}
export function withTool(policy: McpPolicy, name: string, on: boolean): McpPolicy {
  const others = policy.disabledTools.filter((tool) => tool !== name);
  return { ...policy, disabledTools: on ? others : [...others, name] };
}
