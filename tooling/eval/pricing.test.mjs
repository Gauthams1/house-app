import { expect, it } from 'vitest';
import { addUsage, costOf, emptyUsage, priceFor } from './pricing.mjs';

const million = (fields) => ({ ...emptyUsage(), ...fields });

it('prices Claude Opus 5.5 at $4 in, $20 out, $0.20 cache read, 1.25x input for cache writes', () => {
  const price = priceFor('claude-opus-5-5');
  expect(costOf(million({ input_tokens: 1e6 }), price)).toBeCloseTo(4);
  expect(costOf(million({ output_tokens: 1e6 }), price)).toBeCloseTo(20);
  expect(costOf(million({ cache_read_input_tokens: 1e6 }), price)).toBeCloseTo(0.2);
  expect(costOf(million({ cache_creation_input_tokens: 1e6 }), price)).toBeCloseTo(5);
});
it('prices Claude Sonnet 5.5 cache reads at $0.10 and falls back to 10% of input elsewhere', () => {
  const read = million({ cache_read_input_tokens: 1e6 });
  expect(costOf(read, priceFor('claude-sonnet-5-5'))).toBeCloseTo(0.1);
  expect(costOf(read, priceFor('claude-opus-5'))).toBeCloseTo(0.5);
});
it('uses the long-prompt rate for Claude Haiku 5.5 above 100K prompt tokens', () => {
  const price = priceFor('claude-haiku-5-5');
  expect(costOf(million({ input_tokens: 50_000 }), price)).toBeCloseTo(0.005);
  expect(
    costOf(million({ input_tokens: 200_000, output_tokens: 1e6 }), price),
  ).toBeCloseTo(2.6);
});
it('refuses an unknown model unless the price is supplied', () => {
  expect(() => priceFor('claude-nope')).toThrow(/EVAL_PRICE_INPUT/);
  const custom = priceFor('claude-nope', {
    EVAL_PRICE_INPUT: '3',
    EVAL_PRICE_OUTPUT: '15',
  });
  expect(costOf(million({ input_tokens: 1e6, output_tokens: 1e6 }), custom)).toBeCloseTo(
    18,
  );
});
it('tolerates a missing usage field and adds usage objects', () => {
  expect(costOf({ input_tokens: 10 }, priceFor('claude-opus-5-5'))).toBeGreaterThan(0);
  const total = addUsage(emptyUsage(), { input_tokens: 5, output_tokens: 2 });
  expect(addUsage(total, { input_tokens: 1 })).toEqual({
    input_tokens: 6,
    output_tokens: 2,
    cache_creation_input_tokens: 0,
    cache_read_input_tokens: 0,
  });
});
