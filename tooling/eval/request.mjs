// Models that take adaptive thinking and `output_config.effort` (claude-api skill).
const ADAPTIVE = /^claude-(fable|mythos|opus-5|opus-4-[678]|sonnet-5|sonnet-4-6|haiku-5)/;

/** Removes the `$schema` marker some MCP tool schemas carry; keeps `$defs` and `$ref`. */
export function cleanSchema(node) {
  if (Array.isArray(node)) return node.map(cleanSchema);
  if (node === null || typeof node !== 'object') return node;
  return Object.fromEntries(
    Object.entries(node)
      .filter(([key]) => key !== '$schema')
      .map(([key, value]) => [key, cleanSchema(value)]),
  );
}
/** MCP `tools/list` entries as Messages API tool definitions. */
export function toAnthropicTools(mcpTools) {
  return mcpTools.map((tool) => ({
    name: tool.name,
    description: tool.description ?? '',
    input_schema: cleanSchema(tool.inputSchema),
  }));
}
/** The server's own `initialize` instructions, framed for an agent with no other context. */
export function systemPrompt(instructions) {
  return [
    'You are connected to the Home architecture app through MCP tools. Complete the',
    'task you are given by calling those tools, check your work by reading the model',
    'back, and stop with a short summary when it is done. Never invent ids.',
    '',
    String(instructions ?? ''),
  ].join('\n');
}
/**
 * The fixed part of every Messages API request in one run. Prompt caching is automatic
 * (top-level cache_control) because each turn resends the same tools and history.
 * tool_choice stays `auto`: forced tool use is rejected on current models.
 */
export function baseRequest(config, system, tools) {
  return {
    model: config.model,
    max_tokens: config.maxTokens,
    system,
    tools,
    tool_choice: { type: 'auto' },
    cache_control: { type: 'ephemeral' },
    ...(ADAPTIVE.test(config.model)
      ? { thinking: { type: 'adaptive' }, output_config: { effort: config.effort } }
      : {}),
    ...(config.fallbacks
      ? { betas: ['server-side-fallback-2026-07-01'], fallbacks: 'default' }
      : {}),
  };
}
/** The Messages API call for a request: the beta namespace only when fallbacks are on. */
export function createMessage(client, request) {
  const api = request.fallbacks ? client.beta.messages : client.messages;
  return api.create(request);
}
