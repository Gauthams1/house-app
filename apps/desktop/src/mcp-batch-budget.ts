import type { ProjectFile } from '@house/project-model';
import { toolError } from './mcp-errors';
// Every sub-command re-parses the whole document twice on the Electron main
// thread (assertCommandPermission) and again in the renderer, and that cost
// grows faster than the element count. Measured here: 100 commands on 5000
// elements took 19.0 s in the permission pass and 19.7 s in the renderer-side
// apply, far past the 5 s command acknowledgement window.
export const batchBudget = { units: 20_000, minElements: 200 } as const;
type Sized = Pick<ProjectFile, 'elements'>;
interface Budget {
  readonly units: number;
  readonly minElements: number;
}
export class BatchBudget {
  constructor(private readonly budget: Budget) {}
  maxCommands(file: Sized): number {
    return Math.max(1, Math.floor(this.budget.units / this.weight(file)));
  }
  assert(file: Sized, commands: readonly unknown[]): void {
    const { units: budget, minElements } = this.budget;
    const units = commands.length * this.weight(file);
    if (units <= budget) return;
    const max = this.maxCommands(file);
    throw toolError({
      code: 'COMMAND_REJECTED',
      message: `Batch too large for this project: ${String(commands.length)} commands on ${String(file.elements.length)} elements cost ${String(units)} units, over the budget of ${String(budget)} (commands x max(elements, ${String(minElements)})).`,
      hint: `Split it into batches of at most ${String(max)} commands, reading the revision between batches. No changes applied.`,
      data: { maxCommands: max, units, budget },
    });
  }
  private weight(file: Sized): number {
    return Math.max(file.elements.length, this.budget.minElements);
  }
}
export function createBatchBudget(budget: Budget = batchBudget): BatchBudget {
  return new BatchBudget(budget);
}
const defaultBudget = createBatchBudget();
export function maxBatchCommands(file: Sized): number {
  return defaultBudget.maxCommands(file);
}
export function assertBatchBudget(file: Sized, commands: readonly unknown[]): void {
  defaultBudget.assert(file, commands);
}
