// The skill's default model; override with EVAL_MODEL.
export const DEFAULT_MODEL = 'claude-opus-5-5';
const EFFORTS = ['low', 'medium', 'high', 'xhigh', 'max'];

function positive(env, name, fallback) {
  const raw = env[name];
  if (raw === undefined || raw === '') return fallback;
  const value = Number(raw);
  if (!Number.isFinite(value) || value <= 0)
    throw new Error(`${name} must be a positive number, got "${raw}"`);
  return value;
}
function flags(argv) {
  const found = { replay: false, scripted: false, brief: 'house-from-empty', paths: [] };
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === '--replay') found.replay = true;
    else if (arg === '--scripted') found.scripted = true;
    else if (arg === '--brief') found.brief = String(argv[++i]);
    else if (arg === '--') continue;
    else if (arg.startsWith('--')) throw new Error(`Unknown option ${arg}`);
    else found.paths.push(arg);
  }
  return found;
}
/** Reads `argv` and `env`; nothing here ever reads or returns the API key. */
export function parseConfig(argv, env) {
  const found = flags(argv);
  const effort = env.EVAL_EFFORT ?? 'high';
  if (!EFFORTS.includes(effort))
    throw new Error(`EVAL_EFFORT must be one of ${EFFORTS.join(', ')}, got "${effort}"`);
  return {
    mode: found.replay || found.scripted ? 'replay' : 'live',
    scripted: found.scripted,
    brief: found.brief,
    paths: found.paths,
    model: env.EVAL_MODEL || DEFAULT_MODEL,
    effort,
    repeats: Math.floor(positive(env, 'EVAL_REPEATS', 1)),
    maxUsd: positive(env, 'EVAL_MAX_USD', 3),
    maxTurns: Math.floor(positive(env, 'EVAL_MAX_TURNS', 60)),
    maxTokens: Math.floor(positive(env, 'EVAL_MAX_TOKENS', 16_000)),
    fallbacks: env.EVAL_FALLBACKS === 'default',
  };
}
/** Live runs spend money: refuse without a key, and never echo it. */
export function requireApiKey(env) {
  const key = env.ANTHROPIC_API_KEY;
  if (typeof key !== 'string' || key.trim() === '')
    throw new Error(
      'ANTHROPIC_API_KEY is not set. eval:agent makes paid API calls and will not run ' +
        'without it. eval:replay needs no key.',
    );
  return key.trim();
}
/** Removes the key from text that is about to be printed or recorded. */
export function redact(text, env) {
  const key = env.ANTHROPIC_API_KEY;
  const value = typeof text === 'string' ? text : JSON.stringify(text);
  return key ? value.split(key).join('[redacted]') : value;
}
