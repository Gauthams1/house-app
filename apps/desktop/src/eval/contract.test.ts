import { afterAll, beforeAll, expect, it } from 'vitest';
import {
  allowAllMcpPolicy,
  defaultMcpPolicy,
  mcpToolCatalog,
} from '@house/desktop-bridge';
import type { McpToolPermission } from '@house/desktop-bridge';
import { defaultBuilding } from '@house/project-model';
import { installMcpPolicy } from '../mcp-policy-state';
import { startHarness } from './harness.test-support';
import type { Harness, ListedTool } from './harness.test-support';
import { rejects } from './rejects';
import {
  defaultedRequiredGap,
  schemaMarkerGap,
  undescribedAllowed,
  unitsAllowed,
} from './known-gaps';
import {
  annotationFindings,
  isGuardedWrite,
  names,
  silentUnitTools,
  undescribedFindings,
} from './rules';
import { defaultedRequiredPairs, hasKey, projection, schemaCaps } from './surface';

const MAX_ERROR_BYTES = 1_500;
const MIN_DESCRIPTION = 15;
const MIN_WRITE_DESCRIPTION = 80;
const file = {
  version: 1 as const,
  name: 'Contract',
  elements: [],
  building: defaultBuilding(),
};
let harness: Harness;
let tools: ListedTool[];
beforeAll(async () => {
  harness = await startHarness({ file, appRevision: 10 });
  tools = await harness.tools();
});
afterAll(async () => {
  await harness.close();
});

it('matches the reviewed compact tools/list projection', () => {
  expect(tools.map(projection).sort()).toMatchSnapshot();
});
it('lists exactly the policy catalog under allow-all', () => {
  expect(names(tools)).toEqual(names(mcpToolCatalog));
  expect(tools).toHaveLength(61);
});
it('gives every tool a real description, longer for document writes', () => {
  expect(tools.filter(isGuardedWrite).length).toBeGreaterThanOrEqual(19);
  for (const tool of tools) {
    const text = tool.description ?? '';
    expect(text.length, tool.name).toBeGreaterThanOrEqual(MIN_DESCRIPTION);
    expect(text, tool.name).not.toMatch(/todo|tbd|lorem|validated Redux history/i);
    if (isGuardedWrite(tool))
      expect(text.length, tool.name).toBeGreaterThan(MIN_WRITE_DESCRIPTION);
  }
});
it('states units on write tools that take lengths or angles, bar the pinned gaps', () => {
  expect(silentUnitTools(tools)).toEqual(Object.keys(unitsAllowed).sort());
});
it('describes every input property, or pins the gap with a reason', () => {
  const { unallowed, stale } = undescribedFindings(tools, undescribedAllowed);
  expect(unallowed).toEqual([]);
  expect(stale).toEqual([]);
  for (const entry of undescribedAllowed) expect(entry.reason.length).toBeGreaterThan(30);
});
it('keeps $schema out of listed schemas, bar the pinned gap', () => {
  const marked = tools.filter((t) => hasKey(t.inputSchema, '$schema'));
  expect(names(marked)).toEqual([...schemaMarkerGap.tools].sort());
});
it('does not list a defaulted property as required, bar the pinned gap', () => {
  expect(defaultedRequiredPairs(tools)).toEqual(defaultedRequiredGap.pairs);
});
it('advertises the batch and page caps the schemas enforce', async () => {
  const data = (await harness.call('house_server_info')).structured['data'] as {
    maxBatch: number;
    maxPage: number;
  };
  expect(schemaCaps(tools)).toEqual({
    maxPage: [data.maxPage],
    maxBatch: [data.maxBatch],
  });
});
it('keeps destructive and read-only hints consistent with the scope catalog', () => {
  const { problems, quiet } = annotationFindings(tools, mcpToolCatalog);
  expect(problems).toEqual([]);
  expect(quiet).toEqual([
    'house_discard_changes',
    'house_navigate',
    'house_select_element',
    'house_set_view',
  ]);
});
it('lists 49 of 61 tools under the default policy and hides the library and app writes', async () => {
  installMcpPolicy(defaultMcpPolicy());
  try {
    const listed = names(await harness.tools());
    const optIn = (t: McpToolPermission): boolean =>
      t.write.some((s) => ['application', 'library'].includes(s));
    expect(listed).toHaveLength(49);
    expect(names(mcpToolCatalog.filter((t) => !listed.includes(t.name)))).toEqual(
      names(mcpToolCatalog.filter(optIn)),
    );
  } finally {
    installMcpPolicy(allowAllMcpPolicy());
  }
});
it('KNOWN GAP: unknown-id update_level and delete_element succeed as empty no-ops', async () => {
  const { revision } = harness.store.getState().workspace;
  const level = { id: 'L9', name: 'Ghost', kind: 'upper', elevation: 3, height: 2.8 };
  for (const [name, args] of [
    ['house_update_level', { level }],
    ['house_delete_element', { id: 'X1' }],
  ] as const) {
    const reply = await harness.call(name, { revision, ...args });
    const receipt = reply.structured['data'] as Record<string, string[]>;
    expect(reply.isError, name).toBe(false);
    expect([receipt['created'], receipt['changed'], receipt['deleted']]).toEqual([
      [],
      [],
      [],
    ]);
  }
  expect(harness.store.getState().workspace.revision).toBe(revision);
});
it('has a rejecting call for every write tool (add a row to eval/rejects.ts)', () => {
  const writes = names(mcpToolCatalog.filter((t) => t.mode === 'write'));
  expect(Object.keys(rejects).sort(), 'add a row to eval/rejects.ts').toEqual(writes);
});
it.each(Object.entries(rejects))(
  'rejects %s with a typed, bounded error',
  async (name, reject) => {
    const before = harness.store.getState().workspace;
    const reply = await harness.call(name, reject.args(before.revision));
    expect(reply.isError).toBe(true);
    expect(reply.errorCode).toBe(reject.code);
    expect(reply.text.startsWith(`${reject.code}:`)).toBe(true);
    if (reject.field) expect(reply.structured).toHaveProperty(reject.field);
    expect(reply.bytes).toBeLessThanOrEqual(MAX_ERROR_BYTES);
    const after = harness.store.getState().workspace;
    expect([after.revision, after.past.length]).toEqual([
      before.revision,
      before.past.length,
    ]);
  },
);
