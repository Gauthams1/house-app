import { applicationPending } from './application-channel';
import {
  defaultMcpPolicy,
  deniedMcpPolicy,
  mcpToolCatalog,
  parseMcpPolicyUpdate,
} from '@house/desktop-bridge';
import type { McpPolicyState } from '@house/desktop-bridge';
import { filePolicyStore } from './mcp-policy-storage';
import type { PolicyStore } from './mcp-policy-storage';
import { defaultPolicyState } from './mcp-policy-state';
import type { PolicyStateStore } from './mcp-policy-state';
import { setCommandAccess, commandPending } from './document-command-channel';
export interface PolicyServiceDeps {
  state: PolicyStateStore;
  commandPending: () => boolean;
  applicationPending: () => boolean;
  setCommandAccess: (value: boolean) => void;
}
const realDeps: PolicyServiceDeps = {
  state: defaultPolicyState,
  commandPending: (): boolean => commandPending(),
  applicationPending: (): boolean => applicationPending(),
  setCommandAccess: (value): void => {
    setCommandAccess(value);
  },
};
export class McpPolicyService {
  private store: PolicyStore | undefined;
  constructor(private readonly deps: PolicyServiceDeps) {}
  async initialize(store: PolicyStore): Promise<void> {
    this.store = store;
    try {
      this.deps.state.installMcpPolicy((await store.read()) ?? defaultMcpPolicy());
    } catch {
      const denied = deniedMcpPolicy();
      denied.disabledTools = mcpToolCatalog.map((t) => t.name);
      this.deps.state.installMcpPolicy(
        denied,
        'Saved permissions could not be loaded. All MCP access is blocked. Review and Apply a replacement policy.',
      );
    }
  }
  get(): McpPolicyState {
    return this.deps.state.permissionState();
  }
  async update(value: unknown): Promise<McpPolicyState> {
    const update = parseMcpPolicyUpdate(value);
    if (this.deps.commandPending() || this.deps.applicationPending())
      throw new Error(
        'A model command outcome is pending or unknown. Wait for acknowledgement, or restart Home if it cannot recover, before changing exposure.',
      );
    this.deps.state.beginPolicyUpdate(update.revision);
    try {
      if (!this.store)
        throw new Error('Native permission storage is not initialized. Restart Home.');
      await this.store.save(update.policy);
      this.deps.setCommandAccess(false);
      return this.deps.state.installMcpPolicy(update.policy);
    } finally {
      this.deps.state.finishPolicyUpdate();
    }
  }
}
export function createMcpPolicyService(
  deps: Partial<PolicyServiceDeps> = {},
): McpPolicyService {
  return new McpPolicyService({ ...realDeps, ...deps });
}
const defaultService = createMcpPolicyService();
export function initializeMcpPolicy(storagePath: string): Promise<void> {
  return defaultService.initialize(filePolicyStore(storagePath));
}
export function getMcpPolicy(): McpPolicyState {
  return defaultService.get();
}
export function updateMcpPolicy(value: unknown): Promise<McpPolicyState> {
  return defaultService.update(value);
}
