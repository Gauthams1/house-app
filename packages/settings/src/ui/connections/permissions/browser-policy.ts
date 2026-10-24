import {
  defaultMcpPolicy,
  deniedMcpPolicy,
  mcpToolCatalog,
  parseMcpPolicyState,
} from '@house/desktop-bridge';
import type { McpPolicy, McpPolicyState } from '@house/desktop-bridge';
const key = 'house-mcp-browser-policy-v1';
export function browserPolicy(): McpPolicyState {
  try {
    const raw = localStorage.getItem(key);
    return raw
      ? parseMcpPolicyState(JSON.parse(raw))
      : { policy: defaultMcpPolicy(), revision: 0, error: '' };
  } catch {
    const policy = deniedMcpPolicy();
    policy.disabledTools = mcpToolCatalog.map((t) => t.name);
    return {
      policy,
      revision: 0,
      error: 'Browser draft could not be loaded. Review before replacing it.',
    };
  }
}
export function saveBrowserPolicy(policy: McpPolicy, revision: number): McpPolicyState {
  if (browserPolicy().revision !== revision)
    throw new Error('Browser policy changed. Reload before applying.');
  const next = parseMcpPolicyState({ policy, revision: revision + 1, error: '' });
  localStorage.setItem(key, JSON.stringify(next));
  return next;
}
