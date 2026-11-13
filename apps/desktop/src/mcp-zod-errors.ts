import type { ZodError, core } from 'zod';
type Issue = core.$ZodIssue;
type Path = readonly PropertyKey[];
interface Found {
  path: Path;
  text: string;
  valid?: string[];
  got?: string;
}
const MAX_LINES = 6;
export function formatPath(path: Path): string {
  return path.reduce<string>((text, part): string => {
    if (typeof part === 'number') return `${text}[${String(part)}]`;
    return text ? `${text}.${String(part)}` : String(part);
  }, '');
}
function lookup(input: unknown, path: Path): unknown {
  let node = input;
  for (const key of path) {
    if (typeof node !== 'object' || node === null) return undefined;
    node = (node as Record<PropertyKey, unknown>)[key];
  }
  return node;
}
function describe(value: unknown): string {
  if (value === undefined) return 'nothing';
  if (typeof value === 'string') return JSON.stringify(value.slice(0, 40));
  if (typeof value === 'number' || typeof value === 'boolean') return String(value);
  return Array.isArray(value) ? 'an array' : value === null ? 'null' : 'an object';
}
function typeText(issue: Issue, got: unknown): string {
  if (issue.code !== 'invalid_type') return issue.message;
  if (got === undefined) return `required, expected ${issue.expected}`;
  return `expected ${issue.expected}, got ${describe(got)}`;
}
function enumeration(path: Path, got: unknown, valid: string[]): Found {
  const seen = describe(got);
  return {
    path,
    valid,
    got: seen,
    text: `got ${seen}, expected one of ${valid.join(', ')}`,
  };
}
function leaf(issue: Issue, path: Path, input: unknown): Found {
  const got = lookup(input, path);
  if (issue.code === 'invalid_value')
    return enumeration(path, got, issue.values.map(String));
  if (issue.code === 'unrecognized_keys')
    return { path, text: `unknown key ${issue.keys.map((k) => `"${k}"`).join(', ')}` };
  return { path, text: typeText(issue, got) };
}
function depth(branch: Issue[]): number {
  return Math.min(...branch.map((i): number => i.path.length));
}
function bestBranch(branches: Issue[][]): Issue[] {
  const sorted = [...branches].sort(
    (a, b): number => depth(b) - depth(a) || a.length - b.length,
  );
  return sorted[0] ?? [];
}
function siblingValues(branches: Issue[][], relative: Path): string[] {
  const want = formatPath(relative);
  return branches.flat().flatMap((i): string[] => {
    const same = i.code === 'invalid_value' && formatPath(i.path) === want;
    return same ? i.values.map(String) : [];
  });
}
function expand(issue: Issue, base: Path, input: unknown): Found[] {
  const path = [...base, ...issue.path];
  if (issue.code !== 'invalid_union') return [leaf(issue, path, input)];
  if (issue.discriminator !== undefined && issue.errors.length === 0)
    return [
      enumeration(
        path,
        lookup(input, path),
        'options' in issue ? (issue.options ?? []).map(String) : [],
      ),
    ];
  const chosen = bestBranch(issue.errors);
  const others = issue.errors.filter((b): boolean => b !== chosen);
  return chosen.flatMap((inner): Found[] =>
    expand(inner, path, input).map((f): Found => widen(f, inner, others)),
  );
}
function widen(found: Found, inner: Issue, others: Issue[][]): Found {
  if (!found.valid) return found;
  const extra = siblingValues(others, inner.path);
  const valid = [...new Set([...found.valid, ...extra])];
  return {
    ...found,
    valid,
    text: `got ${found.got ?? 'nothing'}, expected one of ${valid.join(', ')}`,
  };
}
export interface FlatIssues {
  lines: string[];
  valid?: string[];
}
export function flattenZodError(error: ZodError, input?: unknown): FlatIssues {
  const found = error.issues.flatMap((issue): Found[] => expand(issue, [], input));
  const lines = [
    ...new Set(found.map((f): string => `${formatPath(f.path) || '(input)'}: ${f.text}`)),
  ];
  const shown = lines.slice(0, MAX_LINES);
  if (lines.length > MAX_LINES)
    shown.push(`(${String(lines.length - MAX_LINES)} more problems)`);
  const valid = found.find((f): boolean => !!f.valid)?.valid;
  return { lines: shown, ...(valid ? { valid } : {}) };
}
