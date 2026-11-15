import { requireApiKey } from './config.mjs';

/**
 * The official Anthropic SDK, loaded only for a live run. The SDK reads ANTHROPIC_API_KEY
 * itself, so the key is checked here but never passed around, printed or recorded.
 */
export async function createClient(env) {
  requireApiKey(env);
  let sdk;
  try {
    sdk = await import('@anthropic-ai/sdk');
  } catch {
    throw new Error(
      'The Anthropic SDK is not installed. Add it with ' +
        '`pnpm add -D -w @anthropic-ai/sdk` (package.json is outside this branch), then rerun.',
    );
  }
  return new sdk.default({ maxRetries: 3 });
}
