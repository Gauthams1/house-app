// Entry point for tooling/eval: tsup bundles this so plain Node can start the real MCP
// server, drive it and grade it (see tooling/eval/server.mjs). Not imported by the app.
import { houseBrief } from './briefs/house';

export { startHarness } from './harness.test-support';
export { createAgent } from './agent';
export { makeWorld } from './run-brief';
/** Briefs the LLM runner can grade: the oracle is the house brief's assertions. */
export const briefs = [houseBrief];
