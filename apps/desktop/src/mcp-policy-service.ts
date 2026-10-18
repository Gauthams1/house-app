import { applicationPending } from './application-channel';
import {
  defaultMcpPolicy,
  deniedMcpPolicy,
  mcpToolCatalog,
  parseMcpPolicyUpdate,
} from '@house/desktop-bridge';
import type { McpPolicyState } from '@house/desktop-bridge';
import { readMcpPolicy, saveMcpPolicy } from './mcp-policy-storage';
import {
  permissionState,
  installMcpPolicy,
  beginPolicyUpdate,
  finishPolicyUpdate,
} from './mcp-policy-state';
import { setCommandAccess, commandPending } from './document-command-channel';
let path: string | undefined;
export async function initializeMcpPolicy(storagePath: string): Promise<void> {
  path = storagePath;
  try {
    installMcpPolicy((await readMcpPolicy(storagePath)) ?? defaultMcpPolicy());
  } catch {
    const denied = deniedMcpPolicy();
    denied.disabledTools = mcpToolCatalog.map((t) => t.name);
    installMcpPolicy(
      denied,
      'Saved permissions could not be loaded. All MCP access is blocked. Review and Apply a replacement policy.',
    );
  }
}
export function getMcpPolicy(): McpPolicyState {
  return permissionState();
}
export async function updateMcpPolicy(value: unknown): Promise<McpPolicyState> {
  const update = parseMcpPolicyUpdate(value);
  if (commandPending() || applicationPending())
    throw new Error(
      'A model command outcome is pending or unknown. Wait for acknowledgement, or restart House if it cannot recover, before changing exposure.',
    );
  beginPolicyUpdate(update.revision);
  try {
    if (!path)
      throw new Error('Native permission storage is not initialized. Restart House.');
    await saveMcpPolicy(path, update.policy);
    setCommandAccess(false);
    return installMcpPolicy(update.policy);
  } finally {
    finishPolicyUpdate();
  }
}
