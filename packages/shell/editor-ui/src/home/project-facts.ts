import { unitFactor } from '@house/editor-react';
import type { Preferences, ProjectFile } from '@house/project-model';
type Units = Preferences['units'];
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
  return new Date(timestamp).toLocaleDateString(undefined, {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}
