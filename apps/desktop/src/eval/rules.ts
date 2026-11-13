import type { McpToolPermission } from '@house/desktop-bridge';
import type { ListedTool } from './harness.test-support';
import type { Allowance } from './known-gaps';
import { numericProperties, propertiesOf, undescribedLeaves } from './surface';

interface Found {
  tool: string;
  prop: string;
}
export const names = (list: { name: string }[]): string[] =>
  list.map((t) => t.name).sort();

/** Document write tools carry the project guard (`projectId` described as a guard). */
export function isGuardedWrite(tool: ListedTool): boolean {
  if (tool.annotations.readOnlyHint) return false;
  return propertiesOf(tool).some(
    (p) => p.name === 'projectId' && /guard/i.test(String(p.schema['description'])),
  );
}
/** Write tools with numeric inputs whose description names no unit. */
export function silentUnitTools(tools: ListedTool[]): string[] {
  const takesNumbers = (t: ListedTool): boolean =>
    !t.annotations.readOnlyHint && numericProperties(t).length > 0;
  const statesUnit = (t: ListedTool): boolean =>
    /metres?|degrees?/i.test(t.description ?? '');
  return names(tools.filter((t) => takesNumbers(t) && !statesUnit(t)));
}
function allows(entry: Allowance, found: Found): boolean {
  return (
    (entry.tools?.includes(found.tool) ?? true) &&
    (entry.props?.includes(found.prop) ?? true)
  );
}
/** Undescribed leaves nobody has allowed, and allowances that no longer offend. */
export function undescribedFindings(
  tools: ListedTool[],
  allowed: Allowance[],
): { unallowed: Found[]; stale: string[] } {
  const found = tools.flatMap((t) =>
    undescribedLeaves(t).map((prop): Found => ({ tool: t.name, prop })),
  );
  return {
    unallowed: found.filter((f) => !allowed.some((a) => allows(a, f))),
    stale: allowed.filter((a) => !found.some((f) => allows(a, f))).map((a) => a.reason),
  };
}
function hintProblems(
  entry: McpToolPermission,
  hints: ListedTool['annotations'],
): string[] {
  const reads = entry.mode === 'read';
  const typed = reads
    ? hints.destructiveHint !== true
    : typeof hints.destructiveHint === 'boolean';
  const touchesData =
    entry.write.some((s) => s !== 'application') || entry.dynamic === true;
  const problems = [
    (hints.readOnlyHint === true) !== reads ? 'readOnlyHint disagrees with the mode' : '',
    typed ? '' : 'destructiveHint missing or set on a read tool',
    entry.mode === 'write' && touchesData && hints.destructiveHint !== true
      ? 'writes data but is not marked destructive'
      : '',
  ];
  return problems.filter(Boolean).map((p) => `${entry.name}: ${p}`);
}
/** Annotation problems against the scope catalog, plus the non-destructive writers. */
export function annotationFindings(
  tools: ListedTool[],
  catalog: McpToolPermission[],
): { problems: string[]; quiet: string[] } {
  const problems: string[] = [];
  const quiet: string[] = [];
  for (const entry of catalog) {
    const hints = tools.find((t) => t.name === entry.name)?.annotations ?? {};
    problems.push(...hintProblems(entry, hints));
    if (entry.mode !== 'read' && hints.destructiveHint === false) quiet.push(entry.name);
  }
  return { problems, quiet: quiet.sort() };
}
