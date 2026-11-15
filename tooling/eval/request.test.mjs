import { expect, it } from 'vitest';
import {
  baseRequest,
  cleanSchema,
  createMessage,
  systemPrompt,
  toAnthropicTools,
} from './request.mjs';

const config = {
  model: 'claude-opus-5-5',
  effort: 'high',
  maxTokens: 16000,
  fallbacks: false,
};

it('strips $schema at every depth and keeps $defs and $ref', () => {
  const schema = {
    $schema: 'https://json-schema.org/draft/2020-12/schema',
    type: 'object',
    properties: { a: { $ref: '#/$defs/x' } },
    $defs: { x: { $schema: 'nested', type: 'number' } },
  };
  expect(cleanSchema(schema)).toEqual({
    type: 'object',
    properties: { a: { $ref: '#/$defs/x' } },
    $defs: { x: { type: 'number' } },
  });
});
it('turns MCP tools into Messages API tools', () => {
  const tools = [
    {
      name: 'house_get_plot',
      description: 'Read plot',
      inputSchema: { type: 'object', $schema: 'x' },
      annotations: {},
    },
  ];
  expect(toAnthropicTools(tools)).toEqual([
    {
      name: 'house_get_plot',
      description: 'Read plot',
      input_schema: { type: 'object' },
    },
  ]);
});
it('puts the server instructions after a short framing paragraph', () => {
  expect(systemPrompt('Units are metres.')).toContain('Units are metres.');
  expect(systemPrompt(undefined)).toContain('Never invent ids');
});
it('builds the Opus 5.5 request: adaptive thinking, effort, auto tool choice, cached prefix', () => {
  const request = baseRequest(config, 'sys', [{ name: 't' }]);
  expect(request).toMatchObject({
    model: 'claude-opus-5-5',
    max_tokens: 16000,
    tool_choice: { type: 'auto' },
    cache_control: { type: 'ephemeral' },
    thinking: { type: 'adaptive' },
    output_config: { effort: 'high' },
  });
  expect(request).not.toHaveProperty('temperature');
  expect(request).not.toHaveProperty('fallbacks');
});
it('sends no thinking or effort to models that do not take them', () => {
  const request = baseRequest({ ...config, model: 'claude-haiku-4-5' }, 's', []);
  expect(request).not.toHaveProperty('thinking');
  expect(request).not.toHaveProperty('output_config');
});
it('adds refusal fallbacks only when asked, and then calls the beta namespace', () => {
  const calls = [];
  const client = {
    messages: { create: (r) => calls.push(['plain', r]) },
    beta: { messages: { create: (r) => calls.push(['beta', r]) } },
  };
  createMessage(client, baseRequest(config, 's', []));
  createMessage(client, baseRequest({ ...config, fallbacks: true }, 's', []));
  expect(calls.map((c) => c[0])).toEqual(['plain', 'beta']);
  expect(calls[1][1]).toMatchObject({
    betas: ['server-side-fallback-2026-07-01'],
    fallbacks: 'default',
  });
});
