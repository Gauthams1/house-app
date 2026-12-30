import {
  defaultMcpPolicy,
  deniedMcpPolicy,
  mcpToolCatalog,
  parseMcpPolicyState,
} from '@house/desktop-bridge';
import type { McpPolicy, McpPolicyState } from '@house/desktop-bridge';
const key = 'house-mcp-browser-policy-v1';
/** Nothing at all: no category and no tool. */
export function denyAll(): McpPolicy {
  return { ...deniedMcpPolicy(), disabledTools: mcpToolCatalog.map((t) => t.name) };
}
/** Permissions kept in this browser. Home for macOS has its own and enforces them. */
export function browserPolicy(): McpPolicyState {
  try {
    const raw = localStorage.getItem(key);
    return raw
      ? parseMcpPolicyState(JSON.parse(raw))
      : { policy: defaultMcpPolicy(), revision: 0, error: '' };
  } catch {
    return {
      policy: denyAll(),
      revision: 0,
      error:
        'The permissions saved in this browser could not be read, so everything is off. Check them before you apply.',
    };
  }
}
function saveBrowserPolicy(policy: McpPolicy, revision: number): McpPolicyState {
  if (browserPolicy().revision !== revision)
    throw new Error(
      'The permissions were changed in another window. Select Reload saved first.',
    );
  const next = parseMcpPolicyState({ policy, revision: revision + 1, error: '' });
  localStorage.setItem(key, JSON.stringify(next));
  return next;
}
export async function readPolicy(): Promise<McpPolicyState> {
  const bridge = window.houseDesktop;
  return bridge ? parseMcpPolicyState(await bridge.mcpPolicy()) : browserPolicy();
}
/** Refuses when somebody else saved after `revision` was read. */
export async function savePolicy(
  policy: McpPolicy,
  revision: number,
): Promise<McpPolicyState> {
  const bridge = window.houseDesktop;
  return bridge
    ? parseMcpPolicyState(await bridge.setMcpPolicy({ policy, revision }))
    : saveBrowserPolicy(policy, revision);
}
