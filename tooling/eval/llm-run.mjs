import { join } from 'node:path';
import { URL, fileURLToPath } from 'node:url';
import { createClient } from './client.mjs';
import { parseConfig, redact, requireApiKey } from './config.mjs';
import { costOf, priceFor } from './pricing.mjs';
import { createMessage } from './request.mjs';
import { loadLibrary } from './server.mjs';
import { playBrief } from './session.mjs';
import { aggregate, formatReport, runLine } from './report.mjs';
import { driftBetween, replayClient } from './replay.mjs';
import { writeScriptedTranscript } from './scripted.mjs';
import {
  appendEvent,
  readEvents,
  recordedResults,
  splitRuns,
  transcriptFiles,
} from './transcript.mjs';

const evalDir = fileURLToPath(new URL('../../.eval/', import.meta.url));
const out = (text) => process.stdout.write(`${text}\n`);

function pickBrief(lib, id) {
  const brief = lib.briefs.find((b) => b.id === id);
  if (!brief)
    throw new Error(
      `Unknown brief "${id}". Known: ${lib.briefs.map((b) => b.id).join(', ')}`,
    );
  return brief;
}
function liveSetup(config, client, price, file) {
  return {
    config,
    ledger: { spent: 0 },
    caps: { maxTurns: config.maxTurns, maxUsd: config.maxUsd },
    create: (request) => createMessage(client, request),
    cost: (usage) => costOf(usage, price),
    scrub: (text) => redact(text, process.env),
    record: (event) => {
      appendEvent(file, event);
    },
  };
}
function announce(config, brief, file) {
  out(
    `LIVE ${brief.id} on ${config.model} (effort ${config.effort}), ${String(config.repeats)} run(s)`,
  );
  out(
    `Caps: $${String(config.maxUsd)} total, ${String(config.maxTurns)} turns per run. Transcript: ${file}`,
  );
}
async function liveRun(lib, brief, setup, run) {
  const { config } = setup;
  const meta = {
    type: 'meta',
    brief: brief.id,
    model: config.model,
    effort: config.effort,
    run,
  };
  setup.record(meta);
  const result = await playBrief(lib, brief, setup);
  setup.record({
    type: 'outcome',
    stop: result.stop,
    usd: result.usd,
    checks: result.checks,
  });
  out(runLine(result, run - 1, config.repeats));
  return result;
}
async function liveRuns(config, lib, brief) {
  const client = await createClient(process.env);
  const stamp = new Date().toISOString().replaceAll(':', '-');
  const file = join(evalDir, `${stamp}-${brief.id}-${config.model}.jsonl`);
  const setup = liveSetup(config, client, priceFor(config.model, process.env), file);
  announce(config, brief, file);
  const results = [];
  for (let run = 1; run <= config.repeats; run += 1)
    results.push(await liveRun(lib, brief, setup, run));
  return results;
}
async function replayRun(lib, run) {
  const brief = pickBrief(lib, run.meta.brief);
  const turns = run.assistant.length;
  const result = await playBrief(lib, brief, {
    config: {
      model: run.meta.model,
      effort: run.meta.effort ?? 'high',
      maxTokens: 1,
      fallbacks: false,
    },
    ledger: { spent: 0 },
    caps: { maxTurns: turns + 1, maxUsd: Infinity },
    create: replayClient(run).messages.create,
    cost: () => 0,
    scrub: (text) => text,
    record: () => undefined,
  });
  const drift = driftBetween(recordedResults(run), result.toolResults);
  out(
    `${runLine(result, 0, 1)} drift=${String(drift.length)} (recorded: ${run.meta.synthetic ? 'synthetic' : run.meta.model})`,
  );
  return result;
}
async function replayAll(config, lib) {
  const files = config.scripted
    ? [
        await writeScriptedTranscript(
          lib,
          pickBrief(lib, config.brief),
          join(evalDir, `scripted-${config.brief}.jsonl`),
        ),
      ]
    : config.paths.length
      ? config.paths
      : transcriptFiles(evalDir);
  if (!files.length)
    throw new Error(
      'No transcripts in .eval/. Run `pnpm eval:agent` first, or pass --scripted.',
    );
  out(`REPLAY (no API calls, $0 spent): ${files.join(', ')}`);
  const results = [];
  for (const file of files)
    for (const run of splitRuns(readEvents(file)))
      results.push(await replayRun(lib, run));
  return results;
}
async function main() {
  const config = parseConfig(process.argv.slice(2), process.env);
  if (config.mode === 'live') requireApiKey(process.env);
  const lib = await loadLibrary();
  const results =
    config.mode === 'live'
      ? await liveRuns(config, lib, pickBrief(lib, config.brief))
      : await replayAll(config, lib);
  out(formatReport(config.mode === 'live' ? 'LIVE' : 'REPLAY', aggregate(results)));
  return results.every((r) => r.checks.every((c) => c.pass)) ? 0 : 1;
}
main().then(
  (code) => {
    process.exit(code);
  },
  (error) => {
    process.stderr.write(
      `${redact(error instanceof Error ? error.message : String(error), process.env)}\n`,
    );
    process.exit(2);
  },
);
