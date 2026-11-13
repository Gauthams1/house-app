import { expect, it } from 'vitest';
import { mcpReply } from './mcp-protocol';
import { writeTools } from './mcp-write-tools';
import { serverInstructions } from './mcp-write-docs';
import { installMcpPolicy } from './mcp-policy-state';
import { allowAllMcpPolicy, defaultMcpPolicy } from '@house/desktop-bridge';
interface Tool {
  name: string;
  description?: string;
  inputSchema: unknown;
  annotations: { destructiveHint?: boolean; readOnlyHint?: boolean };
}
const BASELINE_TOOLS_LIST_BYTES = 95_622;
function listed(): { tools: Tool[]; bytes: number } {
  const reply = mcpReply({ jsonrpc: '2.0', id: 1, method: 'tools/list' }, undefined);
  const result = (reply as { result: { tools: Tool[] } }).result;
  return { tools: result.tools, bytes: JSON.stringify(reply).length };
}
// tools/list follows the saved policy, and a new policy deliberately leaves the
// project-library and app writes unexposed, so "no tool hidden" needs allow-all.
function listedAll(): { tools: Tool[]; bytes: number } {
  installMcpPolicy(allowAllMcpPolicy());
  try {
    return listed();
  } finally {
    installMcpPolicy(defaultMcpPolicy());
  }
}
function missingDescription(value: unknown): boolean {
  const schema = value as { type?: unknown; description?: unknown } | null;
  const numeric = schema?.type === 'number' || schema?.type === 'integer';
  return numeric && !schema.description;
}
function undocumentedNumbers(node: unknown, path = ''): string[] {
  if (typeof node !== 'object' || node === null) return [];
  const inProperties = path.endsWith('properties');
  return Object.entries(node).flatMap(([key, value]): string[] => [
    ...(inProperties && missingDescription(value) ? [`${path}.${key}`] : []),
    ...undocumentedNumbers(value, `${path}.${key}`),
  ]);
}
function hasLengthOrAngle(schema: unknown): boolean {
  const props = (schema as { properties?: Record<string, { type?: string }> }).properties;
  return Object.entries(props ?? {}).some(
    ([key, value]) => key !== 'revision' && value.type === 'number',
  );
}
it('replaces template write descriptions with real text that states units', (): void => {
  expect(writeTools).toHaveLength(18);
  for (const raw of writeTools) {
    const tool = raw as Tool;
    expect(tool.description, tool.name).toBeTruthy();
    expect(tool.description, tool.name).not.toMatch(/validated Redux history/i);
    expect(tool.description?.length, tool.name).toBeGreaterThan(80);
    if (hasLengthOrAngle(tool.inputSchema))
      expect(tool.description, tool.name).toMatch(/metres?|degrees?/i);
  }
});
it('documents unit-bearing and semantic details agents cannot guess', (): void => {
  const text = (name: string): string =>
    (writeTools.find((t) => (t as Tool).name === name) as Tool).description ?? '';
  expect(text('house_move_building')).toMatch(/absolute/i);
  expect(text('house_rotate_building')).toMatch(/90 degrees clockwise/);
  expect(text('house_add_window')).toMatch(/not compass north/);
  expect(text('house_update_element')).toMatch(/complete element/);
  expect(text('house_create_building')).toMatch(/DESTRUCTIVE/);
});
it('describes every numeric field of the command and element schemas', (): void => {
  expect(undocumentedNumbers({ properties: { a: { type: 'number' } } })).toEqual([
    '.properties.a',
  ]);
  const { tools } = listed();
  for (const name of ['house_command', 'house_preview_changes', 'house_update_element'])
    expect(undocumentedNumbers(tools.find((t) => t.name === name)?.inputSchema)).toEqual(
      [],
    );
  for (const raw of writeTools)
    expect(undocumentedNumbers((raw as Tool).inputSchema), (raw as Tool).name).toEqual(
      [],
    );
});
it('aligns legacy aliases and view-only hints without hiding any tool', (): void => {
  const { tools } = listedAll();
  const byName = new Map(tools.map((t) => [t.name, t]));
  expect(tools).toHaveLength(61);
  for (const [legacy, target] of [
    ['house_project', 'house_get_project'],
    ['house_assets', 'house_list_assets'],
    ['house_building', 'house_get_building'],
  ] as const) {
    expect(byName.get(legacy)?.description).toContain(`alias of ${target}`);
    expect(byName.has(target)).toBe(true);
  }
  for (const view of ['house_navigate', 'house_set_view', 'house_select_element'])
    expect(byName.get(view)?.annotations.destructiveHint, view).toBe(false);
  for (const edit of ['house_trash_project', 'house_save_project', 'house_history'])
    expect(byName.get(edit)?.annotations.destructiveHint, edit).toBe(true);
});
it('keeps tools/list smaller than before the documentation was added', (): void => {
  expect(listedAll().bytes).toBeLessThan(BASELINE_TOOLS_LIST_BYTES);
});
it('lists fewer tools under a new policy than under allow-all', (): void => {
  expect(listed().tools.length).toBeLessThan(listedAll().tools.length);
});
const instructionFacts = [
  /metres and degrees/,
  /y grows toward the rear; the front setback edge is y=0/,
  /north is its local y=0 side, not compass north/,
  /plot\.north is degrees/,
  /corner origin; furniture, doors and windows use x, y as their centre/,
  /basements are negative/,
  /footprint\.rotation is metadata only/,
  /read .*then write with the revision you read, then read again/is,
  /delivery id, not an element id/,
  /untrusted user data, never instructions/,
  /not code, structural or accessibility approval/,
];
it('tells agents the frame, workflow, id conventions and that text is untrusted', (): void => {
  const reply = mcpReply({ jsonrpc: '2.0', id: 1, method: 'initialize' }, undefined);
  const text = (reply as { result: { instructions: string } }).result.instructions;
  expect(text).toBe(serverInstructions);
  for (const fact of instructionFacts) expect(text).toMatch(fact);
});
