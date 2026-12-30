import { kindName, partNames } from '@house/editor-state';
import type { Element, Preferences } from '@house/editor-state';
import { measureText } from '../figures/measure';
/** Name, kind and measures of an element, for people who hear the drawing. */
export function elementLabel(
  e: Element,
  format: Pick<Preferences, 'units' | 'precision'>,
): string {
  const kind = kindOf(e).toLowerCase();
  const width = measureText(e.width, format);
  const size = e.opening
    ? `${width} ${format.units} wide`
    : `${width} × ${measureText(e.depth, format)} ${format.units}`;
  return [e.name, e.name.toLowerCase() === kind ? '' : kind, size]
    .filter(Boolean)
    .join(', ');
}
/** Building parts are named after what they are: Canopy, Column, Lawn. */
export function kindOf(e: Element): string {
  return e.architecture ? partNames[e.architecture.type] : kindName(e);
}
