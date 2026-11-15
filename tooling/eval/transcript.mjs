import { appendFileSync, mkdirSync, readFileSync, readdirSync } from 'node:fs';
import { dirname, join } from 'node:path';

/** Appends one JSON line; creates the directory. Transcripts live in git-ignored .eval/. */
export function appendEvent(file, event) {
  mkdirSync(dirname(file), { recursive: true });
  appendFileSync(file, `${JSON.stringify(event)}\n`);
}
export function readEvents(file) {
  return readFileSync(file, 'utf8')
    .split('\n')
    .filter((line) => line.trim() !== '')
    .map((line) => JSON.parse(line));
}
/** Groups events into runs: each `meta` event starts one, an `outcome` event ends it. */
export function splitRuns(events) {
  const runs = [];
  for (const event of events) {
    if (event.type === 'meta')
      runs.push({ meta: event, assistant: [], results: [], outcome: null });
    else if (runs.length === 0) continue;
    else if (event.type === 'assistant') runs.at(-1).assistant.push(event);
    else if (event.type === 'tool_results') runs.at(-1).results.push(event);
    else if (event.type === 'outcome') runs.at(-1).outcome = event;
  }
  return runs;
}
export function transcriptFiles(directory) {
  try {
    return readdirSync(directory)
      .filter((name) => name.endsWith('.jsonl'))
      .sort()
      .map((name) => join(directory, name));
  } catch {
    return [];
  }
}
/** Recorded tool results, in call order, for drift checks. */
export function recordedResults(run) {
  return run.results.flatMap((turn) => turn.results);
}
