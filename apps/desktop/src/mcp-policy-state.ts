import { defaultMcpPolicy, parseMcpPolicy } from '@house/desktop-bridge';
import type { McpPolicy, McpPolicyState } from '@house/desktop-bridge';
export class PolicyStateStore {
  private state: McpPolicyState = {
    policy: defaultMcpPolicy(),
    revision: 0,
    error: '',
  };
  private busy = false;
  permissionState(): McpPolicyState {
    return structuredClone(this.state);
  }
  policyUpdating(): boolean {
    return this.busy;
  }
  beginPolicyUpdate(revision: number): void {
    if (this.busy) throw new Error('Another permission update is being saved.');
    if (revision !== this.state.revision)
      throw new Error('Permissions changed. Reload and review again.');
    this.busy = true;
  }
  finishPolicyUpdate(): void {
    this.busy = false;
  }
  installMcpPolicy(policy: McpPolicy, error = ''): McpPolicyState {
    this.state = {
      policy: parseMcpPolicy(policy),
      revision: this.state.revision + 1,
      error,
    };
    return this.permissionState();
  }
}
export const defaultPolicyState = new PolicyStateStore();
export function permissionState(): McpPolicyState {
  return defaultPolicyState.permissionState();
}
export function policyUpdating(): boolean {
  return defaultPolicyState.policyUpdating();
}
export function beginPolicyUpdate(revision: number): void {
  defaultPolicyState.beginPolicyUpdate(revision);
}
export function finishPolicyUpdate(): void {
  defaultPolicyState.finishPolicyUpdate();
}
export function installMcpPolicy(policy: McpPolicy, error = ''): McpPolicyState {
  return defaultPolicyState.installMcpPolicy(policy, error);
}
