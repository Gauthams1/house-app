import { defaultBuilding, projectFileSchema } from '@house/project-model';
import type { BuildingCommand, ProjectFile } from '@house/project-model';
import { addedElement, apply, applySet, resolveCommand, resolveElement } from './place';
import type { Refs } from './place';
import { recipeSchema } from './recipe-schema';
import type { Op, Recipe } from './recipe-schema';

export interface StepReport {
  id: string;
  label: string;
  commands: number;
  elements: number;
}
export interface RunResult {
  file: ProjectFile;
  /** Every command applied, with real ids: replay these through the UI or MCP. */
  commands: BuildingCommand[];
  steps: StepReport[];
  refs: Refs;
}
interface State {
  file: ProjectFile;
  commands: BuildingCommand[];
  refs: Refs;
}

function send(state: State, command: BuildingCommand): void {
  state.file = apply(state.file, command);
  state.commands.push(command);
}

function place(state: State, op: Extract<Op, { op: 'place' }>): void {
  const before = state.file;
  send(state, resolveCommand(op.command, state.refs));
  const created = addedElement(before, state.file);
  state.refs[op.ref] = created.id;
  if (op.set) {
    const element = resolveElement(applySet(created, op.set), state.refs);
    send(state, { type: 'element', element });
  }
}

function runOp(state: State, op: Op): void {
  if (op.op === 'command') send(state, op.command);
  else if (op.op === 'insert') {
    send(state, { type: 'insert', element: op.element });
    state.refs[op.element.id] = op.element.id;
  } else place(state, op);
}

function start(recipe: Recipe): State {
  const file = projectFileSchema.parse({
    version: 1,
    name: recipe.name,
    elements: [],
    building: defaultBuilding(),
  });
  return { file, commands: [], refs: {} };
}

function wrap(error: unknown, stepId: string, index: number): Error {
  const reason = error instanceof Error ? error.message : String(error);
  return new Error(`Step ${stepId}, op ${String(index + 1)}: ${reason}`);
}

/** Replay a recipe through the same command path the UI and MCP use. */
export function runRecipe(input: unknown): RunResult {
  const recipe = recipeSchema.parse(input);
  const state = start(recipe);
  const steps = recipe.steps.map((step): StepReport => {
    const before = state.commands.length;
    step.ops.forEach((op, index): void => {
      try {
        runOp(state, op);
      } catch (error) {
        throw wrap(error, step.id, index);
      }
    });
    const { id, label } = step;
    const commands = state.commands.length - before;
    return { id, label, commands, elements: state.file.elements.length };
  });
  return { file: state.file, commands: state.commands, steps, refs: state.refs };
}

/** Split commands into batches a client can send (a batch holds 1 to 100). */
export function batches(commands: BuildingCommand[], size = 50): BuildingCommand[][] {
  if (size < 1 || size > 100) throw new Error('Batch size must be 1 to 100.');
  const out: BuildingCommand[][] = [];
  for (let i = 0; i < commands.length; i += size) out.push(commands.slice(i, i + size));
  return out;
}
