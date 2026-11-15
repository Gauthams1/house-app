import { expect, it } from 'vitest';
import { fakeClient, options, reply, toolUse, usage } from './fakes.mjs';
import { runAgent } from './loop.mjs';

const text = [{ type: 'text', text: 'Done.' }];

it('sends all parallel tool results back in ONE user message, in order, assistant content unchanged', async () => {
  const calls = [
    toolUse('t1', 'house_get_plot'),
    toolUse('t2', 'house_get_level', { id: 'G' }),
  ];
  const client = fakeClient([reply(calls), reply(text, 'end_turn')]);
  const { opts } = options(client, {
    execute: (b) => Promise.resolve({ text: `ran ${b.name}`, isError: b.id === 't2' }),
  });
  const result = await runAgent(opts);
  const second = client.requests[1].messages;
  expect(second.map((m) => m.role)).toEqual(['user', 'assistant', 'user']);
  expect(second[1].content).toEqual(calls);
  expect(second[2].content).toEqual([
    { type: 'tool_result', tool_use_id: 't1', content: 'ran house_get_plot' },
    {
      type: 'tool_result',
      tool_use_id: 't2',
      content: 'ran house_get_level',
      is_error: true,
    },
  ]);
  expect(result.stop).toBe('end_turn');
  expect(result.turns).toBe(2);
});
it('sums usage and cost across turns and charges the shared ledger', async () => {
  const client = fakeClient([
    reply([toolUse('a', 'x')], 'tool_use', usage(1000, 100)),
    reply(text, 'end_turn', usage(2000, 200)),
  ]);
  const { opts } = options(client, { cost: (u) => u.input_tokens / 1000 });
  const result = await runAgent(opts);
  expect(result.usage.input_tokens).toBe(3000);
  expect(result.usage.output_tokens).toBe(300);
  expect(result.usd).toBeCloseTo(3);
  expect(opts.ledger.spent).toBeCloseTo(3);
});
it('stops at EVAL_MAX_TURNS: that many API calls, no more', async () => {
  const client = fakeClient([reply([toolUse('a', 'x')])]);
  const { opts } = options(client, { caps: { maxTurns: 3, maxUsd: 100 } });
  const result = await runAgent(opts);
  expect(client.requests).toHaveLength(3);
  expect(result.stop).toBe('max_turns');
});
it('stops before a turn that would reach EVAL_MAX_USD and never overspends past one turn', async () => {
  const client = fakeClient([reply([toolUse('a', 'x')])]);
  const { opts } = options(client, {
    cost: () => 0.4,
    caps: { maxTurns: 50, maxUsd: 1 },
  });
  const result = await runAgent(opts);
  expect(client.requests).toHaveLength(2);
  expect(result.stop).toBe('budget');
  expect(result.usd).toBeLessThan(1);
});
it('refuses to start when the shared budget is already spent', async () => {
  const client = fakeClient([reply(text, 'end_turn')]);
  const { opts } = options(client, {
    ledger: { spent: 5 },
    caps: { maxTurns: 5, maxUsd: 5 },
  });
  expect((await runAgent(opts)).stop).toBe('budget');
  expect(client.requests).toHaveLength(0);
});
it.each(['refusal', 'max_tokens'])('ends on %s without running tools', async (stop) => {
  const client = fakeClient([reply([toolUse('a', 'x')], stop)]);
  const { opts } = options(client);
  const result = await runAgent(opts);
  expect(result.stop).toBe(stop);
  expect(result.toolResults).toEqual([]);
});
it('records an API error without the key and ends the run', async () => {
  const failure = Object.assign(new Error('401 invalid key sk-secret-123'), {
    status: 401,
  });
  const client = fakeClient([failure]);
  const { opts, events } = options(client, {
    scrub: (t) => t.replaceAll('sk-secret-123', '[redacted]'),
  });
  const result = await runAgent(opts);
  expect(result.stop).toBe('api_error');
  expect(result.status).toBe(401);
  expect(JSON.stringify([result, events])).not.toContain('sk-secret-123');
  expect(result.error).toContain('[redacted]');
});
it('records each turn as an assistant event followed by its tool results', async () => {
  const client = fakeClient([
    reply([toolUse('a', 'house_get_plot')]),
    reply(text, 'end_turn'),
  ]);
  const { opts, events } = options(client);
  await runAgent(opts);
  expect(events.map((e) => e.type)).toEqual(['assistant', 'tool_results', 'assistant']);
  expect(events[1].results).toEqual([
    { name: 'house_get_plot', is_error: false, text: 'ran house_get_plot' },
  ]);
});
