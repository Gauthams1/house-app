export const mcpVersions = ['2025-11-25', '2025-06-18', '2025-03-26'] as const;
export function supportedMcpVersion(value: unknown): boolean {
  return typeof value === 'string' && mcpVersions.some((version) => version === value);
}
export function negotiateMcpVersion(value: unknown): string {
  return supportedMcpVersion(value) ? String(value) : mcpVersions[0];
}
