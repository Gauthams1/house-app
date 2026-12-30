import { lengthLabel } from '@house/editor-react';
import type { Preferences, ProjectFile } from '@house/editor-state';
import type { BuildingLevel } from '@house/project-model';
/** Everything the title block says. */
export interface SheetTitles {
  office: string;
  project: string;
  drawing: string;
  floor: string;
  level: string;
  scale: string;
  sheet: string;
  author: string;
  date: string;
  number: string;
}
/** A house without a building model has one floor. */
const onlyFloor: BuildingLevel = {
  id: 'G',
  name: 'Ground floor',
  kind: 'ground',
  elevation: 0,
  height: 2.8,
};
interface Sheet {
  file: ProjectFile;
  /** Id of the floor. */
  floor: string;
  scale: number;
  preferences: Preferences;
}
export function sheetTitles(sheet: Sheet, date: Date): SheetTitles {
  const { file, floor, preferences, scale } = sheet;
  const levels = file.building?.levels ?? [onlyFloor];
  const level = levels.find((l): boolean => l.id === floor) ?? onlyFloor;
  return {
    office: preferences.office,
    project: file.name,
    drawing: drawingTitle(level.name),
    floor: level.name,
    level: elevationLabel(level.elevation, preferences),
    scale: `1:${String(scale)}`,
    sheet: preferences.sheet,
    author: preferences.author,
    date: date.toLocaleDateString('en-GB', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    }),
    number: drawingNumber(levels, level),
  };
}
const order = /^(ground|first|second|third|\w+th|\d+\w*|upper|lower|top|main)$/i;
/** `Ground` becomes `Ground floor plan`, `Basement` becomes `Basement plan`. */
export function drawingTitle(floor: string): string {
  const name = floor.charAt(0).toUpperCase() + floor.slice(1);
  if (/\bplan$/i.test(name)) return name;
  return order.test(name) ? `${name} floor plan` : `${name} plan`;
}
/** Height over the ground floor, with its sign as levels are written on drawings. */
function elevationLabel(elevation: number, preferences: Preferences): string {
  const length = lengthLabel(Math.abs(elevation), preferences);
  if (Number.parseFloat(length) === 0) return `±${length}`;
  return `${elevation < 0 ? '−' : '+'}${length}`;
}
/** A-00 is the ground floor, A-01 the floor above it and A-B1 the first basement. */
export function drawingNumber(levels: BuildingLevel[], level: BuildingLevel): string {
  const below = level.elevation < 0;
  const between = levels.filter((l): boolean =>
    below
      ? l.elevation < 0 && l.elevation >= level.elevation
      : l.elevation > 0 && l.elevation <= level.elevation,
  );
  const count = String(between.length);
  return below ? `A-B${count}` : `A-${count.padStart(2, '0')}`;
}
