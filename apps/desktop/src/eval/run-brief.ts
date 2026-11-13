import { createAgent } from './agent';
import { startHarness } from './harness.test-support';
import type { Harness } from './harness.test-support';
import { formatMetrics, summarize } from './recorder';
import type { Metrics, Overhead } from './recorder';
import { check } from './briefs/types';
import type { Brief, Check, Evidence, World } from './briefs/types';

export interface BriefRun {
  id: string;
  checks: Check[];
  metrics: Metrics;
  overhead: Overhead;
  /** One line per tool call (name, arguments, outcome); stable across runs. */
  trace: string[];
}
/** The oracle's view of a server: read tools, call log, and the document it started as. */
export function makeWorld(harness: Harness, baseline = harness.snapshot()): World {
  return {
    harness,
    baseline,
    read: async <T>(tool: string, args: object = {}): Promise<T> => {
      const reply = await harness.call(tool, args);
      if (reply.isError) throw new Error(`${tool} failed: ${reply.text}`);
      return reply.structured['data'] as T;
    },
  };
}
function traceOf(harness: Harness): string[] {
  return harness.log.map(({ tool, args, reply }) => {
    const created = (reply.structured['data'] as { created?: string[] } | undefined)
      ?.created;
    return `${tool} ${JSON.stringify(args)} -> ${reply.errorCode ?? 'ok'} ${(created ?? []).join(',')}`;
  });
}
async function listingCost(harness: Harness): Promise<Overhead> {
  return {
    toolsListBytes: (await harness.rpc('tools/list')).bytes,
    initializeBytes: (await harness.rpc('initialize')).bytes,
  };
}
async function runScript(brief: Brief, harness: Harness): Promise<Evidence | Error> {
  try {
    return await brief.script(await createAgent(harness));
  } catch (error) {
    return error instanceof Error ? error : new Error(String(error));
  }
}
/** Start a real server on the brief's project, run its script, then its assertions. */
export async function runBrief(brief: Brief): Promise<BriefRun> {
  // The default policy is what a fresh install exposes: model writes on, app and library off.
  const harness = await startHarness({ file: brief.start(), allowAll: false });
  try {
    const world = makeWorld(harness);
    const overhead = await listingCost(harness);
    const evidence = await runScript(brief, harness);
    const metrics = summarize(harness.log);
    const trace = traceOf(harness);
    const checks =
      evidence instanceof Error
        ? [check('the script ran to completion', false, evidence.message)]
        : await brief.assert(world, evidence);
    return { id: brief.id, checks, metrics, overhead, trace };
  } finally {
    await harness.close();
  }
}
export function metricsLine(run: BriefRun): string {
  return formatMetrics(run.id, run.metrics, run.overhead);
}
