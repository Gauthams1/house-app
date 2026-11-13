import type { ProjectFile } from '@house/project-model';
// Every sub-command re-parses the whole document twice on the Electron main
// thread (assertCommandPermission) and again in the renderer, and that cost
// grows faster than the element count. Measured here: 100 commands on 5000
// elements took 19.0 s in the permission pass and 19.7 s in the renderer-side
// apply, far past the 5 s command acknowledgement window.
export const batchBudget = { units: 20_000, minElements: 200 } as const;
type Sized = Pick<ProjectFile, 'elements'>;
function weight(file: Sized): number {
  return Math.max(file.elements.length, batchBudget.minElements);
}
export function maxBatchCommands(file: Sized): number {
  return Math.max(1, Math.floor(batchBudget.units / weight(file)));
}
export function assertBatchBudget(file: Sized, commands: readonly unknown[]): void {
  const units = commands.length * weight(file);
  if (units <= batchBudget.units) return;
  throw new Error(
    `Batch too large for this project: ${String(commands.length)} commands on ${String(file.elements.length)} elements cost ${String(units)} units, over the budget of ${String(batchBudget.units)} (commands x max(elements, ${String(batchBudget.minElements)})). Split it into batches of at most ${String(maxBatchCommands(file))} commands, reading the revision between batches. No changes applied.`,
  );
}
