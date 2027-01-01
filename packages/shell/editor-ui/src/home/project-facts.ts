import { unitFactor } from '@house/editor-react';
import { createEditorStore } from '@house/editor-state';
import { projectFileSchema } from '@house/project-model';
import type { Preferences, ProjectFile } from '@house/project-model';
import { formerName, requestedHouse } from '../projects/example-projects';
import { currentProject } from '../projects/project-transfer';
type Units = Preferences['units'];
const samples = [
  currentProject(createEditorStore()),
  requestedHouse,
  requestedHouse && { ...requestedHouse, name: formerName },
].map((file) => JSON.stringify(projectFileSchema.optional().parse(file)));
/** Came with Home, and nobody has changed anything in it yet. */
export const isSample = (file: ProjectFile): boolean =>
  samples.includes(JSON.stringify(file));
/** "28 × 36.13 m", without zeros that say nothing. */
export function sizeLabel(width: number, depth: number, units: Units): string {
  const digits = units === 'mm' ? 0 : 2;
  const [across, along] = [width, depth].map((metres) =>
    String(Number((metres * unitFactor(units)).toFixed(digits))),
  );
  return `${across ?? ''} × ${along ?? ''} ${units}`;
}
export function floorLabel(file: ProjectFile): string {
  const count = file.building?.levels.length ?? 1;
  return `${String(count)} ${count === 1 ? 'floor' : 'floors'}`;
}
export function plotLabel(file: ProjectFile, units: Units): string {
  const plot = file.building?.plot;
  return plot ? `${sizeLabel(plot.width, plot.depth, units)} plot` : '';
}
/**
 * Whether the name fits into the empty corner under the plot's south-west edge. The model is
 * 52vw wide and a letter of the name about 1.35vw.
 */
export function fitsCorner({ name, building }: ProjectFile): boolean {
  if (!building) return false;
  const { width, depth } = building.plot;
  return name.length * 1.35 < (depth / (width + depth)) * 52 - 3;
}
export function dayOf(timestamp: number): string {
  return new Date(timestamp).toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}
/** The same day in full, with its time. */
export function timeOf(timestamp: number): string {
  return new Date(timestamp).toLocaleString('en-GB', {
    dateStyle: 'long',
    timeStyle: 'short',
  });
}
