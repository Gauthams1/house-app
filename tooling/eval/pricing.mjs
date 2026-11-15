// USD per million tokens, from the claude-api skill model table (cached 2026-11-03).
// `cacheRead` is stated only where the skill states it; otherwise 10% of input is used
// and the result is flagged approximate. Cache writes are 1.25x input (5-minute TTL).
const PRICES = {
  'claude-fable-5-2': { input: 8, output: 40, cacheRead: 0.2 },
  'claude-mythos-5-2': { input: 8, output: 40, cacheRead: 0.2 },
  'claude-fable-5-1': { input: 10, output: 50 },
  'claude-mythos-5-1': { input: 10, output: 50 },
  'claude-fable-5': { input: 10, output: 50 },
  'claude-opus-5-5': { input: 4, output: 20, cacheRead: 0.2 },
  'claude-opus-5': { input: 5, output: 25 },
  'claude-opus-4-8': { input: 5, output: 25 },
  'claude-opus-4-7': { input: 5, output: 25 },
  'claude-opus-4-6': { input: 5, output: 25 },
  'claude-sonnet-5-5': { input: 2, output: 10, cacheRead: 0.1 },
  'claude-sonnet-5': { input: 2, output: 10 },
  'claude-sonnet-4-6': { input: 3, output: 15 },
  'claude-haiku-5-5': { input: 0.1, output: 0.5, longInput: 0.5, longOutput: 2.5 },
  'claude-haiku-4-5': { input: 1, output: 5 },
};
const LONG_PROMPT_TOKENS = 100_000;
const CACHE_WRITE = 1.25;
const CACHE_READ_FALLBACK = 0.1;

/** The price row for `model`, or an override from EVAL_PRICE_INPUT / EVAL_PRICE_OUTPUT. */
export function priceFor(model, env = {}) {
  const input = Number(env.EVAL_PRICE_INPUT);
  const output = Number(env.EVAL_PRICE_OUTPUT);
  if (input > 0 && output > 0) return { input, output, custom: true };
  const row = PRICES[model];
  if (row) return row;
  throw new Error(
    `No price for model "${model}". Set EVAL_PRICE_INPUT and EVAL_PRICE_OUTPUT ` +
      '(USD per million tokens) so EVAL_MAX_USD can be enforced.',
  );
}
const n = (value) => (Number.isFinite(value) ? value : 0);

/** Cost in USD of one response, from its `usage` object. */
export function costOf(usage, price) {
  const input = n(usage.input_tokens);
  const created = n(usage.cache_creation_input_tokens);
  const read = n(usage.cache_read_input_tokens);
  const long = !!price.longInput && input + created + read > LONG_PROMPT_TOKENS;
  const inRate = long ? price.longInput : price.input;
  const outRate = long ? price.longOutput : price.output;
  const readRate = price.cacheRead ?? inRate * CACHE_READ_FALLBACK;
  return (
    (input * inRate +
      created * inRate * CACHE_WRITE +
      read * readRate +
      n(usage.output_tokens) * outRate) /
    1_000_000
  );
}
export function emptyUsage() {
  return {
    input_tokens: 0,
    output_tokens: 0,
    cache_creation_input_tokens: 0,
    cache_read_input_tokens: 0,
  };
}
export function addUsage(total, usage) {
  return Object.fromEntries(
    Object.keys(total).map((key) => [key, total[key] + n(usage?.[key])]),
  );
}
