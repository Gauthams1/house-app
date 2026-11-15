import { rmSync } from 'node:fs';
import { appendEvent } from './transcript.mjs';

const none = {
  input_tokens: 0,
  output_tokens: 0,
  cache_creation_input_tokens: 0,
  cache_read_input_tokens: 0,
};
function turnEvents(entry, index) {
  const turn = index + 1;
  const id = `toolu_scripted_${String(index)}`;
  return [
    {
      type: 'assistant',
      turn,
      content: [{ type: 'tool_use', id, name: entry.tool, input: entry.args }],
      stop_reason: 'tool_use',
      usage: none,
      costUsd: 0,
    },
    {
      type: 'tool_results',
      turn,
      results: [
        { name: entry.tool, is_error: entry.reply.isError, text: entry.reply.text },
      ],
    },
  ];
}
function finalEvents(log) {
  const text = [{ type: 'text', text: 'Done.' }];
  return [
    {
      type: 'assistant',
      turn: log.length + 1,
      content: text,
      stop_reason: 'end_turn',
      usage: none,
      costUsd: 0,
    },
    { type: 'outcome', stop: 'end_turn', synthetic: true },
  ];
}
/**
 * A SYNTHETIC transcript: the E2 brief script's own tool calls, laid out as assistant
 * turns. It is not model output; it lets `eval:replay` exercise the loop, the real server
 * and the oracle end to end with no API key and no spend.
 */
export async function writeScriptedTranscript(lib, brief, file) {
  const harness = await lib.startHarness({ file: brief.start(), allowAll: false });
  try {
    await brief.script(await lib.createAgent(harness));
    const meta = {
      type: 'meta',
      brief: brief.id,
      model: 'scripted',
      synthetic: true,
      run: 1,
    };
    const events = [
      meta,
      ...harness.log.flatMap(turnEvents),
      ...finalEvents(harness.log),
    ];
    rmSync(file, { force: true });
    for (const event of events) appendEvent(file, event);
    return file;
  } finally {
    await harness.close();
  }
}
