import type { Building, BuildingLevel, Site } from '@house/project-model';
import type { WorkspaceContents, WorkspaceSnapshot } from '../workspace-types';
import { elementsStep } from './element-steps';
import { degrees, metres } from './element-words';
import type { NameOf } from './element-words';
type Words<T> = Partial<Record<keyof T, string>>;
const plotWords: Words<Building['plot']> = {
  width: 'Plot width',
  depth: 'Plot depth',
  front: 'North setback',
  right: 'East setback',
  rear: 'South setback',
  left: 'West setback',
  north: 'North angle',
};
const houseWords: Words<Building['footprint']> = {
  width: 'House width',
  depth: 'House depth',
  x: 'House offset X',
  y: 'House offset Y',
  rotation: 'House rotation',
};
const floorWords = (name: string): Words<BuildingLevel> => ({
  elevation: `${name} elevation`,
  height: `${name} floor-to-floor height`,
});
const siteWords: Words<Site> = {
  ground: 'Ground surface',
  timeOfDay: 'Time of day',
  haze: 'Haze',
};
const settings: Record<string, string> = {
  grass: 'Lawn',
  desert: 'Desert sand',
  golden: 'Golden hour',
  midday: 'Midday',
  dusk: 'Dusk',
};
/** What a step did, in the words of the interface, from the states before and after it. */
export function stepName(before: WorkspaceContents, after: WorkspaceSnapshot): string {
  if (after.step) return after.step;
  const names = namesIn(before, after);
  const nameOf: NameOf = (id) => names.get(id) ?? id;
  const elements = elementsStep(before.elements, after.elements, nameOf);
  if (onlyAdds(before, after)) return elements;
  const house = after.building
    ? before.building
      ? buildingStep(before.building, after.building)
      : 'Plot and floors added'
    : '';
  return house || elements || 'Project changed';
}
/** The house grows with a room that is drawn beside it. That step is the room. */
function onlyAdds(before: WorkspaceContents, after: WorkspaceContents): boolean {
  return (
    after.elements.length > before.elements.length &&
    after.building?.levels.length === before.building?.levels.length
  );
}
function namesIn(...states: WorkspaceContents[]): Map<string, string> {
  return new Map(
    states
      .flatMap((s) => [...(s.building?.levels ?? []), ...s.elements])
      .map((thing) => [thing.id, thing.name]),
  );
}
function buildingStep(before: Building, after: Building): string {
  return (
    floorsStep(before.levels, after.levels) ||
    valuesStep(plotWords, 'Plot', [before.plot, after.plot]) ||
    houseStep(before.footprint, after.footprint) ||
    valuesStep(siteWords, 'Site', [before.site, after.site])
  );
}
function floorsStep(before: BuildingLevel[], after: BuildingLevel[]): string {
  const added = after.find((l) => !before.some((old) => old.id === l.id));
  if (added)
    return added.name.endsWith(' copy')
      ? `${added.name.slice(0, -' copy'.length)} duplicated`
      : `${added.name} added`;
  for (const old of before) {
    const now = after.find((l) => l.id === old.id);
    if (!now) return `${old.name} deleted`;
    if (now.name !== old.name) return `${old.name} renamed ${now.name}`;
    const change = valuesStep(floorWords(now.name), now.name, [old, now]);
    if (change) return change;
  }
  return '';
}
function houseStep(before: Building['footprint'], after: Building['footprint']): string {
  if (before.rotation !== after.rotation) return 'House rotated 90°';
  const sized = before.width !== after.width || before.depth !== after.depth;
  if (!sized && before.x !== after.x && before.y !== after.y) return 'House moved';
  return valuesStep(houseWords, 'House', [before, after]);
}
/** One value by its name, or only what they belong to when several changed at once. */
function valuesStep<T extends object>(
  words: Words<T>,
  whole: string,
  [before, after]: [T | undefined, T | undefined],
): string {
  if (JSON.stringify(before) === JSON.stringify(after)) return '';
  const changed = (Object.keys(words) as (keyof T)[]).filter(
    (key) => before?.[key] !== after?.[key],
  );
  const [key] = changed;
  if (key === undefined || changed.length > 1) return `${whole} changed`;
  return `${words[key] ?? whole} ${fromTo(before?.[key], after?.[key], key === 'north')}`;
}
function fromTo(was: unknown, now: unknown, angle: boolean): string {
  if (typeof was !== 'number' || typeof now !== 'number')
    return settings[String(now)] ?? '';
  const show = angle ? degrees : metres;
  return `${show(was)} → ${show(now)}`;
}
