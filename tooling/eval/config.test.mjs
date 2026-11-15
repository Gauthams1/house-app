import { expect, it } from 'vitest';
import { DEFAULT_MODEL, parseConfig, redact, requireApiKey } from './config.mjs';

it('defaults to the skill model with explicit caps, one repeat and live mode', () => {
  expect(parseConfig([], {})).toEqual({
    mode: 'live',
    scripted: false,
    brief: 'house-from-empty',
    paths: [],
    model: DEFAULT_MODEL,
    effort: 'high',
    repeats: 1,
    maxUsd: 3,
    maxTurns: 60,
    maxTokens: 16000,
    fallbacks: false,
  });
  expect(DEFAULT_MODEL).toBe('claude-opus-5-5');
});
it('reads EVAL_MODEL, effort, repeats and both caps from the environment', () => {
  const config = parseConfig([], {
    EVAL_MODEL: 'claude-sonnet-5-5',
    EVAL_EFFORT: 'medium',
    EVAL_REPEATS: '5',
    EVAL_MAX_USD: '0.5',
    EVAL_MAX_TURNS: '12',
    EVAL_FALLBACKS: 'default',
  });
  expect(config).toMatchObject({
    model: 'claude-sonnet-5-5',
    effort: 'medium',
    repeats: 5,
    maxUsd: 0.5,
    maxTurns: 12,
    fallbacks: true,
  });
});
it('selects replay from --replay or --scripted and keeps transcript paths', () => {
  expect(parseConfig(['--replay'], {}).mode).toBe('replay');
  expect(parseConfig(['--scripted'], {})).toMatchObject({
    mode: 'replay',
    scripted: true,
  });
  expect(parseConfig(['--replay', 'a.jsonl', 'b.jsonl'], {}).paths).toEqual([
    'a.jsonl',
    'b.jsonl',
  ]);
  expect(parseConfig(['--replay', '--', '--brief', 'x'], {}).brief).toBe('x');
});
it.each([
  [{ EVAL_MAX_USD: '0' }, /EVAL_MAX_USD/],
  [{ EVAL_MAX_TURNS: '-3' }, /EVAL_MAX_TURNS/],
  [{ EVAL_REPEATS: 'many' }, /EVAL_REPEATS/],
  [{ EVAL_EFFORT: 'extreme' }, /EVAL_EFFORT/],
])('rejects a bad setting %j', (env, pattern) => {
  expect(() => parseConfig([], env)).toThrow(pattern);
});
it('rejects an unknown option', () => {
  expect(() => parseConfig(['--nope'], {})).toThrow('Unknown option --nope');
});
it('refuses to run live without a key and never prints one', () => {
  for (const env of [{}, { ANTHROPIC_API_KEY: '' }, { ANTHROPIC_API_KEY: '   ' }])
    expect(() => requireApiKey(env)).toThrow(/ANTHROPIC_API_KEY is not set/);
  expect(requireApiKey({ ANTHROPIC_API_KEY: ' sk-ant-abc ' })).toBe('sk-ant-abc');
});
it('keeps the key out of config, errors and recorded text', () => {
  const env = { ANTHROPIC_API_KEY: 'sk-ant-SECRET', EVAL_MODEL: 'm' };
  expect(JSON.stringify(parseConfig([], env))).not.toContain('SECRET');
  expect(redact('request failed for sk-ant-SECRET twice sk-ant-SECRET', env)).toBe(
    'request failed for [redacted] twice [redacted]',
  );
  expect(redact({ a: 'sk-ant-SECRET' }, env)).not.toContain('SECRET');
  expect(redact('no key here', {})).toBe('no key here');
});
