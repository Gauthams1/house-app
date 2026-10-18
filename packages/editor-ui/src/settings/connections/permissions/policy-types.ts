import type { Dispatch, SetStateAction } from 'react';
import type { McpPolicy, McpPolicyState, McpScope } from '@house/desktop-bridge';
export interface PolicyData {
  saved: McpPolicyState;
  draft: McpPolicy;
  busy: boolean;
  loaded: boolean;
  message: string;
}
export type SetPolicyData = Dispatch<SetStateAction<PolicyData>>;
export interface PolicyActions {
  reload: () => Promise<void>;
  apply: () => Promise<void>;
  scope: (id: McpScope, mode: 'read' | 'write', value: boolean) => void;
  tool: (name: string, enabled: boolean) => void;
  preset: (policy: McpPolicy) => void;
  discard: () => void;
}
export interface McpPolicyEditor extends PolicyData, PolicyActions {
  dirty: boolean;
}
