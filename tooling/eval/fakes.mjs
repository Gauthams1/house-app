/** A fake Messages API: returns the given responses in order and keeps every request. */
export function fakeClient(responses) {
  const requests = [];
  const create = (request) => {
    requests.push(JSON.parse(JSON.stringify(request)));
    const next = responses[requests.length - 1] ?? responses.at(-1);
    if (next instanceof Error) return Promise.reject(next);
    return Promise.resolve(next);
  };
  return { messages: { create }, beta: { messages: { create } }, requests, create };
}
export const usage = (input = 100, output = 50) => ({
  input_tokens: input,
  output_tokens: output,
  cache_creation_input_tokens: 0,
  cache_read_input_tokens: 0,
});
export const toolUse = (id, name, input = {}) => ({ type: 'tool_use', id, name, input });
export const reply = (content, stop = 'tool_use', tokens = usage()) => ({
  content,
  stop_reason: stop,
  usage: tokens,
});
export function options(client, overrides = {}) {
  const events = [];
  return {
    events,
    opts: {
      brief: 'Build a house.',
      request: { model: 'claude-opus-5-5', max_tokens: 100 },
      create: client.create,
      execute: (block) => Promise.resolve({ text: `ran ${block.name}`, isError: false }),
      cost: () => 0.1,
      scrub: (text) => text,
      record: (event) => events.push(event),
      caps: { maxTurns: 10, maxUsd: 100 },
      ledger: { spent: 0 },
      ...overrides,
    },
  };
}
