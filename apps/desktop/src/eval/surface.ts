import type { ListedTool } from './harness.test-support';

export type Json = Record<string, unknown>;
export interface PropertyRef {
  tool: string;
  name: string;
  schema: Json;
  required: boolean;
}
const primitives = ['string', 'number', 'integer', 'boolean'];

export function isJson(value: unknown): value is Json {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}
/** Calls `fn` for every JSON object nested anywhere in `node`, including `$defs`. */
export function visit(node: unknown, fn: (node: Json) => void): void {
  if (Array.isArray(node)) for (const item of node) visit(item, fn);
  else if (isJson(node)) {
    fn(node);
    for (const value of Object.values(node)) visit(value, fn);
  }
}
export function hasKey(node: unknown, key: string): boolean {
  let found = false;
  visit(node, (n) => {
    if (key in n) found = true;
  });
  return found;
}
function pointer(root: Json, ref: string): Json {
  let node: unknown = root;
  for (const key of ref.replace(/^#\//, '').split('/'))
    node = isJson(node) ? node[key] : undefined;
  return isJson(node) ? node : {};
}
/** Follows `$ref` (a described reference keeps its own description). */
function resolve(root: Json, schema: Json): Json {
  let current = schema;
  for (let hop = 0; hop < 8 && typeof current['$ref'] === 'string'; hop += 1) {
    const own = current['description'];
    current = { ...pointer(root, current['$ref']), ...(own ? { description: own } : {}) };
  }
  return current;
}
/** Every named property at any depth, with `$ref` resolved. */
export function propertiesOf(tool: ListedTool): PropertyRef[] {
  const found: PropertyRef[] = [];
  visit(tool.inputSchema, (node) => {
    const props = node['properties'];
    if (!isJson(props)) return;
    const required = Array.isArray(node['required']) ? node['required'] : [];
    for (const [name, raw] of Object.entries(props))
      if (isJson(raw))
        found.push({
          tool: tool.name,
          name,
          schema: resolve(tool.inputSchema, raw),
          required: required.includes(name),
        });
  });
  return found;
}
function isLeaf(schema: Json): boolean {
  if (schema['const'] !== undefined) return false;
  return primitives.includes(String(schema['type'])) || Array.isArray(schema['enum']);
}
const unique = (names: string[]): string[] => [...new Set(names)].sort();
/** Primitive or enum properties with no description (a `const` describes itself). */
export function undescribedLeaves(tool: ListedTool): string[] {
  return unique(
    propertiesOf(tool)
      .filter((p) => isLeaf(p.schema) && !p.schema['description'])
      .map((p) => p.name),
  );
}
/** Numeric properties that can carry a length or an angle (revision, limit excluded). */
export function numericProperties(tool: ListedTool): string[] {
  return unique(
    propertiesOf(tool)
      .filter((p) => ['number', 'integer'].includes(String(p.schema['type'])))
      .map((p) => p.name)
      .filter((name) => name !== 'revision' && name !== 'limit'),
  );
}
/** `tool.property` pairs listed as required although the schema gives them a default. */
export function defaultedRequiredPairs(tools: ListedTool[]): string[] {
  return unique(
    tools.flatMap(propertiesOf).flatMap((p) => {
      const pair = p.required && 'default' in p.schema;
      return pair ? [`${p.tool}.${p.name}`] : [];
    }),
  );
}
/** Largest `maximum` on `limit` and `maxItems` on `commands` (the advertised caps). */
export function schemaCaps(tools: ListedTool[]): {
  maxPage: number[];
  maxBatch: number[];
} {
  const caps = { maxPage: new Set<number>(), maxBatch: new Set<number>() };
  for (const p of tools.flatMap(propertiesOf)) {
    if (p.name === 'limit') caps.maxPage.add(Number(p.schema['maximum']));
    if (p.name === 'commands') caps.maxBatch.add(Number(p.schema['maxItems']));
  }
  return { maxPage: [...caps.maxPage], maxBatch: [...caps.maxBatch] };
}
function typeLabel(schema: Json): string {
  const type = schema['type'];
  if (typeof type === 'string') return type;
  if (Array.isArray(schema['anyOf'])) return 'anyOf';
  if (Array.isArray(schema['oneOf'])) return 'oneOf';
  return typeof schema['$ref'] === 'string' ? 'ref' : 'any';
}
export function firstSentence(text: string): string {
  return /^.*?[.!?](?=\s+[A-Z]|$)/s.exec(text)?.[0] ?? text;
}
/** One reviewable line per tool: name, first sentence, required, top-level types. */
export function projection(tool: ListedTool): string {
  const schema = tool.inputSchema;
  const props = isJson(schema['properties']) ? schema['properties'] : {};
  const required = Array.isArray(schema['required']) ? schema['required'] : [];
  const types = Object.entries(props).map(
    ([name, value]) => `${name}:${typeLabel(isJson(value) ? value : {})}`,
  );
  const { readOnlyHint, destructiveHint } = tool.annotations;
  const hint = readOnlyHint
    ? 'read-only'
    : destructiveHint
      ? 'destructive'
      : 'non-destructive';
  return [
    tool.name,
    firstSentence(tool.description ?? ''),
    `required: ${required.join(',') || '-'}`,
    `props: ${types.join(' ') || '-'}`,
    hint,
  ].join(' | ');
}
