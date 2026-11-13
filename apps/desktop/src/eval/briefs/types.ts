import type { ProjectFile } from '@house/project-model';
import type { Agent } from '../agent';
import type { Harness, Snapshot } from '../harness.test-support';

export interface Check {
  name: string;
  pass: boolean;
  detail: string;
}
/** What an oracle may look at: the live server (read tools), its call log, the start. */
export interface World {
  harness: Harness;
  baseline: Snapshot;
  /** A read tool's `data` through the real server; throws on an error result. */
  read<T>(tool: string, args?: object): Promise<T>;
}
/** Labelled replies and counts a script leaves for its assertions. */
export type Evidence = Record<string, unknown>;
export interface Brief {
  id: string;
  /** The task, as it would be given to an agent. */
  brief: string;
  /** The project the agent starts from. */
  start: () => ProjectFile;
  /** A deterministic sequence of real MCP tool calls. */
  script: (agent: Agent) => Promise<Evidence>;
  /** Machine-checkable outcomes; runs after the script, or after any other agent. */
  assert: (world: World, evidence: Evidence) => Promise<Check[]>;
}
export function check(name: string, pass: boolean, detail: string): Check {
  return { name, pass, detail };
}
export const near = (actual: number, expected: number, tolerance: number): boolean =>
  Math.abs(actual - expected) <= tolerance;
