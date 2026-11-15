import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { expect, it } from 'vitest';
import { fakeClient, options, reply, toolUse } from './fakes.mjs';
import { runAgent } from './loop.mjs';
import { driftBetween, replayClient } from './replay.mjs';
import {
  appendEvent,
  readEvents,
  recordedResults,
  splitRuns,
  transcriptFiles,
} from './transcript.mjs';

const done = [{ type: 'text', text: 'Done.' }];
async function record() {
  const client = fakeClient([
    reply([toolUse('a', 'house_get_plot')]),
    reply(done, 'end_turn'),
  ]);
  const events = [{ type: 'meta', brief: 'b', model: 'claude-opus-5-5' }];
  const { opts } = options(client, { record: (e) => events.push(e) });
  await runAgent(opts);
  return splitRuns(events)[0];
}
function writeSample(file) {
  appendEvent(file, { type: 'meta', brief: 'b', run: 1 });
  appendEvent(file, {
    type: 'assistant',
    turn: 1,
    content: [],
    stop_reason: 'end_turn',
    usage: {},
  });
  appendEvent(file, { type: 'outcome', stop: 'end_turn' });
  appendEvent(file, { type: 'meta', brief: 'b', run: 2 });
}
function expectRuns(runs) {
  expect(runs.map((r) => r.meta.run)).toEqual([1, 2]);
  expect(runs[0].assistant).toHaveLength(1);
  expect(runs[0].outcome.stop).toBe('end_turn');
}
it('writes JSONL, reads it back and groups events into runs', () => {
  const dir = mkdtempSync(join(tmpdir(), 'house-eval-'));
  try {
    const file = join(dir, 'a.jsonl');
    writeSample(file);
    expectRuns(splitRuns(readEvents(file)));
    expect(transcriptFiles(dir)).toEqual([file]);
    expect(transcriptFiles(join(dir, 'missing'))).toEqual([]);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});
it('replays recorded turns in order and fails when the transcript runs out', async () => {
  const run = await record();
  const client = replayClient(run);
  expect((await client.messages.create()).stop_reason).toBe('tool_use');
  expect((await client.messages.create()).stop_reason).toBe('end_turn');
  await expect(client.messages.create()).rejects.toThrow(/no further turn/);
});
it('replays a recorded run through the same loop for free, with no drift', async () => {
  const run = await record();
  const { opts } = options(replayClient(run), { cost: () => 0 });
  const result = await runAgent({ ...opts, create: replayClient(run).messages.create });
  expect(result.stop).toBe('end_turn');
  expect(result.turns).toBe(2);
  expect(result.usd).toBe(0);
  expect(driftBetween(recordedResults(run), result.toolResults)).toEqual([]);
});
it('reports drift when the server answers differently, ignoring delivery ids', async () => {
  const run = await record();
  const changed = options(replayClient(run), {
    create: replayClient(run).messages.create,
    execute: () => Promise.resolve({ text: 'something else', isError: false }),
  });
  const result = await runAgent(changed.opts);
  expect(driftBetween(recordedResults(run), result.toolResults)).toEqual([
    { index: 0, name: 'house_get_plot' },
  ]);
  const a = [{ name: 'w', text: '{"id":"11111111-2222-3333-4444-555555555555"}' }];
  const b = [{ name: 'w', text: '{"id":"aaaaaaaa-bbbb-cccc-dddd-eeeeeeeeeeee"}' }];
  expect(driftBetween(a, b)).toEqual([]);
  expect(driftBetween(a, [])).toHaveLength(1);
});
