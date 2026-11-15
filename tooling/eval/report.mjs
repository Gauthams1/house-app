const usd = (value) => `$${value.toFixed(4)}`;

/** Totals over runs: pass rate, tool calls, errors, tokens and cost. */
export function aggregate(runs) {
  const sum = (pick) => runs.reduce((total, run) => total + pick(run), 0);
  const passed = runs.filter((run) => run.checks.every((c) => c.pass)).length;
  return {
    runs: runs.length,
    passed,
    passRate: runs.length ? passed / runs.length : 0,
    turns: sum((r) => r.turns),
    toolCalls: sum((r) => r.toolCalls),
    toolErrors: sum((r) => r.toolErrors),
    inputTokens: sum((r) => r.usage.input_tokens),
    outputTokens: sum((r) => r.usage.output_tokens),
    cacheReadTokens: sum((r) => r.usage.cache_read_input_tokens),
    cacheWriteTokens: sum((r) => r.usage.cache_creation_input_tokens),
    usd: sum((r) => r.usd),
  };
}
export function runLine(run, index, total) {
  const failed = run.checks.filter((c) => !c.pass).map((c) => c.name);
  return (
    `[run ${String(index + 1)}/${String(total)}] stop=${run.stop} turns=${String(run.turns)} ` +
    `tool_calls=${String(run.toolCalls)} tool_errors=${String(run.toolErrors)} ` +
    `cost=${usd(run.usd)} checks ${String(run.checks.length - failed.length)}/${String(run.checks.length)}` +
    (failed.length ? ` FAILED: ${failed.join('; ')}` : '')
  );
}
export function formatReport(label, a) {
  return [
    `${label}: ${String(a.passed)}/${String(a.runs)} runs passed (${String(Math.round(a.passRate * 100))}%)`,
    `  turns ${String(a.turns)}, tool calls ${String(a.toolCalls)}, tool errors ${String(a.toolErrors)}`,
    `  tokens: input ${String(a.inputTokens)}, output ${String(a.outputTokens)}, ` +
      `cache read ${String(a.cacheReadTokens)}, cache write ${String(a.cacheWriteTokens)}`,
    `  cost ${usd(a.usd)}`,
  ].join('\n');
}
