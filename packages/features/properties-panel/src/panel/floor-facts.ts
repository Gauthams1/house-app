import type { Element, Preferences } from '@house/editor-state';
import type { Building } from '@house/project-model';
import { measureText, unitFactor } from '@house/editor-react';
type Level = Building['levels'][number];
/** Height of a floor with its sign: "+3.45 m", "−3.30 m", "0.00 m". */
export function elevationText(metres: number, preferences: Preferences): string {
  const text = measureText(metres, preferences.units, preferences);
  return metres > 0 ? `+${text}` : text;
}
/** From this floor to the next one up; the top floor gives its own height. */
export function floorToFloor(level: Level, levels: Level[]): number {
  const above = levels
    .map((l): number => l.elevation - level.elevation)
    .filter((rise): boolean => rise > 0);
  return above.length ? Math.min(...above) : level.height;
}
function areaOf(rooms: Element[], preferences: Preferences): string {
  const area = rooms.reduce((sum, r): number => sum + r.width * r.depth, 0);
  const inFeet = preferences.units === 'ft';
  const factor = inFeet ? unitFactor('ft') ** 2 : 1;
  return `${(area * factor).toFixed(1)} ${inFeet ? 'ft²' : 'm²'}`;
}
/** "20.00 × 30.00 m" */
export function sizeText(
  size: { width: number; depth: number },
  preferences: Preferences,
): string {
  const { units } = preferences;
  const width = measureText(size.width, units, preferences).replace(` ${units}`, '');
  return `${width} × ${measureText(size.depth, units, preferences)}`;
}
type Fact = [name: string, value: string];
/** What a floor holds, for the panel when nothing is selected. */
export function floorFacts(
  { building, floor }: { building?: Building | undefined; floor: string },
  elements: Element[],
  preferences: Preferences,
): Fact[] {
  const level = building?.levels.find((l): boolean => l.id === floor);
  const count = (kind: Element['kind']): string =>
    String(elements.filter((e): boolean => e.kind === kind).length);
  const height = level && floorToFloor(level, building?.levels ?? []);
  const rooms = elements.filter((e): boolean => e.kind === 'room');
  return [
    ...(level
      ? ([
          ['Elevation', elevationText(level.elevation, preferences)],
          [
            'Floor-to-floor height',
            measureText(height ?? level.height, preferences.units, preferences),
          ],
        ] satisfies Fact[])
      : []),
    ['Rooms', String(rooms.length)],
    ['Area of rooms', areaOf(rooms, preferences)],
    ['Doors', count('door')],
    ['Windows', count('window')],
    ['All elements', String(elements.length)],
    ...(building
      ? ([['Plot', sizeText(building.plot, preferences)]] satisfies Fact[])
      : []),
  ];
}
