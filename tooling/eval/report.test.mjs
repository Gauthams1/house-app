import { expect, it } from 'vitest';
import { aggregate, formatReport, runLine } from './report.mjs';

const usage = (i, o, r, w) => ({
  input_tokens: i,
  output_tokens: o,
  cache_read_input_tokens: r,
  cache_creation_input_tokens: w,
});
const run = (pass, extra = {}) => ({
  stop: 'end_turn',
  turns: 10,
  toolCalls: 20,
  toolErrors: 1,
  usd: 0.5,
  usage: usage(1000, 200, 5000, 300),
  checks: [
    { name: 'a', pass: true },
    { name: 'b', pass },
  ],
  ...extra,
});

it('reports pass rate, tool calls, errors, tokens and cost over runs', () => {
  const totals = aggregate([run(true), run(false), run(true)]);
  expect(totals).toMatchObject({
    runs: 3,
    passed: 2,
    toolCalls: 60,
    toolErrors: 3,
    inputTokens: 3000,
    outputTokens: 600,
    cacheReadTokens: 15000,
    cacheWriteTokens: 900,
  });
  expect(totals.passRate).toBeCloseTo(2 / 3);
  expect(totals.usd).toBeCloseTo(1.5);
  const text = formatReport('LIVE', totals);
  expect(text).toContain('2/3 runs passed (67%)');
  expect(text).toContain('cost $1.5000');
});
it('prints one line per run naming failed checks', () => {
  expect(runLine(run(true), 0, 3)).toContain('[run 1/3] stop=end_turn turns=10');
  expect(runLine(run(false), 1, 3)).toContain('checks 1/2 FAILED: b');
  expect(aggregate([]).passRate).toBe(0);
});
