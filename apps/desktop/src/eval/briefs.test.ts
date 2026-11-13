import { describe, expect, it } from 'vitest';
import { briefs } from './briefs';
import { houseBrief } from './briefs/house';
import { summarize } from './recorder';
import { metricsLine, runBrief } from './run-brief';
import type { BriefRun } from './run-brief';

const runs: BriefRun[] = [];
for (const brief of briefs) runs.push(await runBrief(brief));

describe.each(runs)('brief $id', (run) => {
  it.each(run.checks)('$name', (c) => {
    expect(c.pass, c.detail).toBe(true);
  });
  it('records its tool calls, errors and result size', () => {
    console.info(metricsLine(run));
    expect(run.metrics.calls).toBeGreaterThan(0);
  });
});
it('scripts are deterministic: a second run makes the same calls with the same outcomes', async () => {
  const again = await runBrief(houseBrief);
  expect(again.trace).toEqual(runs.find((r) => r.id === houseBrief.id)?.trace);
});
it('estimates tokens as result bytes divided by four', () => {
  const reply = {
    isError: false,
    errorCode: undefined,
    text: '',
    structured: {},
    bytes: 4000,
  };
  const log = [
    { tool: 'a', args: {}, reply },
    { tool: 'b', args: {}, reply: { ...reply, isError: true, bytes: 1000 } },
  ];
  expect(summarize(log)).toEqual({
    calls: 2,
    errors: 1,
    bytes: 5000,
    estimatedTokens: 1250,
  });
});
