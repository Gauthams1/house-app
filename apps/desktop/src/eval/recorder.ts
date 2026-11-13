import type { CallRecord } from './harness.test-support';

export interface Metrics {
  calls: number;
  errors: number;
  bytes: number;
  /** Rough context cost: result bytes / 4. Not a tokenizer count. */
  estimatedTokens: number;
}
/** What every agent pays before its first tool call: the tool list and the instructions. */
export interface Overhead {
  toolsListBytes: number;
  initializeBytes: number;
}
export function summarize(log: CallRecord[]): Metrics {
  const bytes = log.reduce((sum, entry) => sum + entry.reply.bytes, 0);
  return {
    calls: log.length,
    errors: log.filter((entry) => entry.reply.isError).length,
    bytes,
    estimatedTokens: Math.round(bytes / 4),
  };
}
const tokens = (bytes: number): string => String(Math.round(bytes / 4));
export function formatMetrics(id: string, m: Metrics, o: Overhead): string {
  return (
    `[eval] ${id}: ${String(m.calls)} tool calls, ${String(m.errors)} errors, ` +
    `${String(m.bytes)} result bytes (~${String(m.estimatedTokens)} tokens, bytes/4); ` +
    `tools/list ${String(o.toolsListBytes)} B (~${tokens(o.toolsListBytes)}), ` +
    `initialize ${String(o.initializeBytes)} B (~${tokens(o.initializeBytes)})`
  );
}
