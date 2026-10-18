import { mcpToolAllowed, mcpToolCatalog } from '@house/desktop-bridge';
import { permissionState, policyUpdating } from './mcp-policy-state';
export function toolPermitted(name: string): boolean {
  return !policyUpdating() && mcpToolAllowed(name, permissionState().policy);
}
export function assertToolPermission(name: string): void {
  if (!toolPermitted(name))
    throw new Error(
      `MCP exposure denied for ${name}. Review Settings > Connections > Tool permissions.`,
    );
}
export function permittedToolNames(): string[] {
  return mcpToolCatalog.filter((t) => toolPermitted(t.name)).map((t) => t.name);
}
