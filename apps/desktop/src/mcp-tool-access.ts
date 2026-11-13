import { mcpToolAllowed, mcpToolCatalog, mcpToolReason } from '@house/desktop-bridge';
import { permissionState, policyUpdating } from './mcp-policy-state';
import { toolError } from './mcp-errors';
export function toolPermitted(name: string): boolean {
  return !policyUpdating() && mcpToolAllowed(name, permissionState().policy);
}
export function assertToolPermission(name: string): void {
  if (policyUpdating())
    throw toolError({
      code: 'WRITE_BUSY',
      message: 'MCP permission update in progress.',
      hint: 'Retry in a few seconds, after the user finishes reviewing permissions.',
    });
  const tool = mcpToolCatalog.find((t) => t.name === name);
  if (!tool)
    throw toolError({
      code: 'NOT_FOUND',
      message: `Unknown tool ${name}.`,
      hint: 'Call tools/list for the tools this connection offers.',
    });
  const reason = mcpToolReason(tool, permissionState().policy);
  if (reason)
    throw toolError({
      code: 'PERMISSION_DENIED',
      message: `MCP exposure denied for ${name}: ${reason}.`,
      hint: 'Ask the user to change it in Settings > Connections > Tool permissions; retrying will not help.',
    });
}
export function permittedToolNames(): string[] {
  return mcpToolCatalog.filter((t) => toolPermitted(t.name)).map((t) => t.name);
}
