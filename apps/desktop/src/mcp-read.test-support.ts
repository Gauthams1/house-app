import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { parseProject } from '@house/project-model';
import type { ProjectFile } from '@house/project-model';
const fixture = new URL(
  '../../../packages/domain/project-model/src/examples/test-mcp.house.json',
  import.meta.url,
);
/** The shipped basement + three-floor example, parsed through the real file boundary. */
export function fixtureProject(): ProjectFile {
  return parseProject(readFileSync(fileURLToPath(fixture), 'utf8'));
}
export function dataOf(result: object | undefined): Record<string, unknown> {
  const content = (result as { structuredContent?: { data?: unknown } } | undefined)
    ?.structuredContent;
  return (content?.data ?? {}) as Record<string, unknown>;
}
export function errorText(result: object | undefined): string {
  const r = result as { isError?: boolean; content?: { text: string }[] } | undefined;
  return r?.isError ? (r.content?.[0]?.text ?? '') : '';
}
