import type { Preferences } from '@house/editor-state';
import { fieldText } from './measure-text';
/** How large a thing is seen from above, in the unit a person chose: "3.12 × 1.76". */
export function sizeText(
  { width, depth }: { width: number; depth: number },
  preferences: Preferences,
): string {
  const text = (length: number): string =>
    fieldText(length, preferences.units, preferences);
  return `${text(width)} × ${text(depth)}`;
}
