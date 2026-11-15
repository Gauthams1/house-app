import { runAgent } from './loop.mjs';
import { baseRequest, systemPrompt, toAnthropicTools } from './request.mjs';

async function startSession(lib, brief, config) {
  const harness = await lib.startHarness({ file: brief.start(), allowAll: false });
  const init = await harness.rpc('initialize');
  const listed = await harness.rpc('tools/list');
  const tools = toAnthropicTools(listed.result?.tools ?? []);
  const system = systemPrompt(init.result?.instructions);
  return { harness, request: baseRequest(config, system, tools) };
}
/**
 * One agent run on a fresh real server: the brief's start project, the default policy,
 * the server's own instructions as the system prompt and its tool list as the tools.
 * Whoever drives the loop (a live model or a replay), the brief's `assert` grades the
 * final document through read tools.
 */
export async function playBrief(lib, brief, setup) {
  const { harness, request } = await startSession(lib, brief, setup.config);
  try {
    const world = lib.makeWorld(harness);
    const execute = (block) => harness.call(block.name, block.input);
    const result = await runAgent({ ...setup, brief: brief.brief, request, execute });
    const toolCalls = harness.log.length;
    const toolErrors = harness.log.filter((entry) => entry.reply.isError).length;
    return { ...result, toolCalls, toolErrors, checks: await brief.assert(world, {}) };
  } finally {
    await harness.close();
  }
}
