import { defaultMcpPolicy, parseMcpPolicy } from '@house/desktop-bridge';
import type { McpPolicy, McpPolicyState } from '@house/desktop-bridge';
let state: McpPolicyState = { policy: defaultMcpPolicy(), revision: 0, error: '' };
let busy = false;
export function permissionState(): McpPolicyState {
  return structuredClone(state);
}
export function policyUpdating(): boolean {
  return busy;
}
export function beginPolicyUpdate(revision: number): void {
  if (busy) throw new Error('Another permission update is being saved.');
  if (revision !== state.revision)
    throw new Error('Permissions changed. Reload and review again.');
  busy = true;
}
export function finishPolicyUpdate(): void {
  busy = false;
}
export function installMcpPolicy(policy: McpPolicy, error = ''): McpPolicyState {
  state = { policy: parseMcpPolicy(policy), revision: state.revision + 1, error };
  return permissionState();
}
