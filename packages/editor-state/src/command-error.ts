interface Issue {
  code?: string;
  path?: unknown[];
  message?: string;
  maximum?: unknown;
  minimum?: unknown;
  inclusive?: boolean;
}
function issueName(path: unknown[]): string {
  const names = path.filter((part): part is string => typeof part === 'string');
  return names.slice(-2).join(' ') || 'Value';
}
function sentence(text: string): string {
  return text.charAt(0).toUpperCase() + text.slice(1);
}
function issueText(issue: Issue): string {
  const name = sentence(issueName(issue.path ?? []));
  if (issue.code === 'too_big')
    return `${name} must be at most ${String(issue.maximum)}.`;
  if (issue.code === 'too_small')
    return `${name} must be ${issue.inclusive ? 'at least' : 'greater than'} ${String(issue.minimum)}.`;
  if (issue.code === 'invalid_type') return `${name} must be a number.`;
  return `${name}: ${issue.message ?? 'is not valid'}.`;
}
function firstIssue(error: unknown): Issue | undefined {
  if (typeof error !== 'object' || error === null || !('issues' in error)) return;
  const issues = error.issues;
  return Array.isArray(issues) ? (issues[0] as Issue | undefined) : undefined;
}
/** Turns a thrown model error into one short sentence; schema issues name the field. */
export function commandMessage(error: unknown, fallback: string): string {
  const issue = firstIssue(error);
  if (issue) return issueText(issue);
  return error instanceof Error && error.message ? error.message : fallback;
}
