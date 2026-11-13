import { mcpReadCatalog } from '@house/desktop-bridge';
import { expect, it } from 'vitest';
import { readTools } from './mcp-read-tools';
interface ToolSchema {
  type: string;
  properties: Record<string, { enum?: string[]; default?: number }>;
  required?: string[];
  additionalProperties: boolean;
}
interface ReadTool {
  name: string;
  inputSchema: ToolSchema;
}
const tools = readTools as ReadTool[];
const schemaOf = (name: string): ToolSchema => {
  const tool = tools.find((t): boolean => t.name === name);
  if (!tool) throw new Error(`missing read tool ${name}`);
  return tool.inputSchema;
};
const BASELINE_READ_BYTES = 12_691;
it('publishes one strict input schema for every read tool in the catalog', (): void => {
  expect(tools.map((t): string => t.name)).toEqual(
    mcpReadCatalog.map((t): string => t.name),
  );
  for (const tool of tools) {
    expect(tool.inputSchema).not.toHaveProperty('$schema');
    expect(tool.inputSchema).toMatchObject({
      type: 'object',
      additionalProperties: false,
    });
  }
});
it('requires id exactly on the get-by-id tools and never requires defaulted fields', (): void => {
  const byId = tools.filter((t): boolean =>
    /^house_get_(level|room|element|asset|material)$/.test(t.name),
  );
  expect(byId).toHaveLength(5);
  for (const tool of byId) expect(tool.inputSchema.required).toEqual(['id']);
  for (const tool of tools.filter((t): boolean => !byId.includes(t)))
    expect(tool.inputSchema.required ?? []).toEqual([]);
});
it('lists only the arguments each tool actually honours', (): void => {
  for (const name of ['house_get_plot', 'house_get_metrics', 'house_server_info'])
    expect(Object.keys(schemaOf(name).properties)).toEqual([]);
  expect(Object.keys(schemaOf('house_list_levels').properties)).toEqual([
    'limit',
    'cursor',
  ]);
  expect(schemaOf('house_list_levels').properties['limit']?.default).toBe(50);
  expect(Object.keys(schemaOf('house_get_issues').properties)).toEqual([
    'levelId',
    'limit',
    'cursor',
  ]);
});
it('offers component and void in the element kind filter and narrows opening/circulation', (): void => {
  const kinds = schemaOf('house_list_elements').properties['kind']?.enum ?? [];
  expect(kinds).toEqual(expect.arrayContaining(['component', 'void', 'room', 'stair']));
  expect(schemaOf('house_get_openings').properties['kind']?.enum).toEqual([
    'door',
    'window',
  ]);
  expect(schemaOf('house_get_circulation').properties['kind']?.enum).toEqual([
    'stair',
    'ramp',
  ]);
});
it('keeps the read portion of tools/list within the pre-change byte budget', (): void => {
  const bytes = Buffer.byteLength(JSON.stringify(readTools));
  expect(tools).toHaveLength(20);
  expect(bytes).toBeLessThan(BASELINE_READ_BYTES);
});
