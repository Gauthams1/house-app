import { addUsage, emptyUsage } from './pricing.mjs';

/** One tool_result block for a tool_use block; every result of a turn goes in one message. */
export function resultBlock(block, reply) {
  return {
    type: 'tool_result',
    tool_use_id: block.id,
    content: reply.text,
    ...(reply.isError ? { is_error: true } : {}),
  };
}
function capReached(opts, state) {
  const { maxTurns, maxUsd } = opts.caps;
  if (state.turns >= maxTurns) return 'max_turns';
  // The next turn costs at least as much as the last one (the history only grows).
  if (opts.ledger.spent + state.lastCost >= maxUsd) return 'budget';
  return '';
}
async function send(opts, state) {
  try {
    return await opts.create({ ...opts.request, messages: state.messages });
  } catch (error) {
    state.stop = 'api_error';
    state.error = opts.scrub(error instanceof Error ? error.message : String(error));
    state.status = error?.status ?? null;
    opts.record({
      type: 'error',
      turn: state.turns + 1,
      status: state.status,
      message: state.error,
    });
    return undefined;
  }
}
function absorb(opts, state, response) {
  const cost = opts.cost(response.usage ?? {});
  state.turns += 1;
  state.lastCost = cost;
  state.usd += cost;
  opts.ledger.spent += cost;
  state.usage = addUsage(state.usage, response.usage);
  state.messages.push({ role: 'assistant', content: response.content });
  opts.record({
    type: 'assistant',
    turn: state.turns,
    content: response.content,
    stop_reason: response.stop_reason,
    usage: response.usage ?? {},
    costUsd: cost,
  });
}
async function runTools(opts, state, content) {
  const blocks = content.filter((block) => block.type === 'tool_use');
  const results = [];
  for (const block of blocks) {
    const reply = await opts.execute(block);
    state.toolResults.push({
      name: block.name,
      text: reply.text,
      isError: reply.isError,
    });
    results.push(resultBlock(block, reply));
  }
  opts.record({
    type: 'tool_results',
    turn: state.turns,
    results: results.map((r, i) => ({
      name: blocks[i].name,
      is_error: !!r.is_error,
      text: r.content,
    })),
  });
  return results;
}
async function step(opts, state) {
  state.stop = capReached(opts, state);
  if (state.stop) return;
  const response = await send(opts, state);
  if (!response) return;
  absorb(opts, state, response);
  if (response.stop_reason !== 'tool_use') {
    state.stop = response.stop_reason ?? 'end_turn';
    return;
  }
  state.messages.push({
    role: 'user',
    content: await runTools(opts, state, response.content),
  });
}
/**
 * The local tool-use loop (claude-api manual loop): send, append the assistant content
 * unchanged, run every tool_use block, return all tool_results in ONE user message,
 * repeat until the model stops asking for tools or a cap is reached.
 * Stops: end_turn, max_turns, budget, refusal, max_tokens, api_error.
 */
export async function runAgent(opts) {
  const state = {
    messages: [{ role: 'user', content: opts.brief }],
    turns: 0,
    usd: 0,
    lastCost: 0,
    usage: emptyUsage(),
    stop: '',
    toolResults: [],
  };
  while (!state.stop) await step(opts, state);
  return {
    stop: state.stop,
    turns: state.turns,
    usd: state.usd,
    usage: state.usage,
    toolResults: state.toolResults,
    error: state.error ?? '',
    status: state.status ?? null,
  };
}
