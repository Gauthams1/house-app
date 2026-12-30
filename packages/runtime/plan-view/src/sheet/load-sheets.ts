import type * as Sheets from './draw-sheet';
let sheets: Promise<typeof Sheets> | undefined;
/** The code that draws sheets. It loads when the first one is looked at or exported. */
export function loadSheets(): Promise<typeof Sheets> {
  return (sheets ??= import('./draw-sheet'));
}
