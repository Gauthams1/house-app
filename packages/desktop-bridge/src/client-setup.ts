export type McpClient = 'Claude Code' | 'Codex' | 'OpenCode';
export const mcpClients: McpClient[] = ['Claude Code', 'Codex', 'OpenCode'];
function shell(value: string): string {
  return "'" + value.replaceAll("'", "'\"'\"'") + "'";
}
export function clientSetup(client: McpClient, endpoint: string, token: string): string {
  if (client === 'Claude Code')
    return `claude mcp add --transport http --scope user house ${shell(endpoint)} --header ${shell(`Authorization: Bearer ${token}`)}`;
  if (client === 'Codex')
    return `[mcp_servers.house]\nurl = ${JSON.stringify(endpoint)}\nhttp_headers = { Authorization = ${JSON.stringify(`Bearer ${token}`)} }`;
  return JSON.stringify(
    {
      mcp: {
        house: {
          type: 'remote',
          url: endpoint,
          enabled: true,
          oauth: false,
          headers: { Authorization: `Bearer ${token}` },
        },
      },
    },
    null,
    2,
  );
}
export function codexEnvironmentSetup(endpoint: string, token: string): string {
  return `export HOUSE_MCP_TOKEN=${shell(token)}\ncodex mcp add house --url ${shell(endpoint)} --bearer-token-env-var HOUSE_MCP_TOKEN\ncodex`;
}
export function clientVerification(client: McpClient): string {
  if (client === 'Claude Code')
    return 'claude mcp list\nclaude mcp get house\n# Inside a local Claude Code session: /mcp';
  if (client === 'Codex') return 'codex mcp list\n# Inside a local Codex session: /mcp';
  return 'opencode mcp list\n# Ask your local OpenCode session to list House tools.';
}
