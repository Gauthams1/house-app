export const documentationLinks = {
  'claude-install': 'https://code.claude.com/docs/en/quickstart',
  'claude-mcp': 'https://code.claude.com/docs/en/mcp',
  'codex-install': 'https://developers.openai.com/codex/quickstart',
  'codex-mcp': 'https://developers.openai.com/codex/mcp',
  'opencode-install': 'https://opencode.ai/docs/',
  'opencode-mcp': 'https://opencode.ai/docs/mcp-servers/',
} as const;
export type DocumentationId = keyof typeof documentationLinks;
export function documentationURL(id: unknown): string {
  if (typeof id !== 'string' || !Object.hasOwn(documentationLinks, id))
    throw new Error('Unknown documentation link');
  return documentationLinks[id as DocumentationId];
}
