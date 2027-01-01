import { readFileSync, writeFileSync } from 'node:fs';
import { screen } from 'electron';
import type { BrowserWindow, Rectangle } from 'electron';
import { z } from 'zod';
/** In points, as all sizes here. */
export const leastWindow = { width: 800, height: 600 };
const usual = { width: 1280, height: 850 };
/** So much of the title bar has to be on a screen that a hand can take hold of it. */
const grip = { width: 160, height: 28 };
const placeSchema = z
  .object({
    ...{ x: z.int(), y: z.int() },
    width: z.int().min(leastWindow.width),
    height: z.int().min(leastWindow.height),
    maximized: z.boolean(),
  })
  .strict();
type Place = z.infer<typeof placeSchema>;
/** Where the window was left, or the middle of the screen. It is never out of reach. */
export function openingPlace(path: string): Omit<Place, 'x' | 'y'> & Partial<Place> {
  const left = keptPlace(path);
  if (left) return { ...onScreen(left), maximized: left.maximized };
  const { workArea } = screen.getPrimaryDisplay();
  return { ...sizeIn(workArea, usual), maximized: false };
}
/** From the window that closes, so that the next one opens there. */
export function keepPlace(window: BrowserWindow, path: string): void {
  window.on('close', (): void => {
    const maximized = window.isMaximized() && !window.isFullScreen();
    try {
      writeFileSync(path, JSON.stringify({ ...window.getNormalBounds(), maximized }));
    } catch (error) {
      console.error(error);
    }
  });
}
function keptPlace(path: string): Place | undefined {
  try {
    return placeSchema.parse(JSON.parse(readFileSync(path, 'utf8')));
  } catch {
    return undefined;
  }
}
/** A screen may be gone, or be a smaller one now. */
function onScreen({ x, y, ...left }: Place): Rectangle {
  const area = screen.getDisplayMatching({ x, y, ...left }).workArea;
  const size = sizeIn(area, left);
  const place = { x, y, ...size };
  if (screen.getAllDisplays().some((display) => isInReach(place, display.workArea)))
    return place;
  return {
    x: between(area.x, x, area.x + area.width - size.width),
    y: between(area.y, y, area.y + area.height - size.height),
    ...size,
  };
}
type Size = Pick<Rectangle, 'width' | 'height'>;
const sizeIn = (area: Size, { width, height }: Size): Size => ({
  width: Math.min(width, area.width),
  height: Math.min(height, area.height),
});
function isInReach({ x, y, width }: Rectangle, area: Rectangle): boolean {
  const shown = Math.min(x + width, area.x + area.width) - Math.max(x, area.x);
  const below = y - area.y;
  return shown >= grip.width && below >= 0 && below <= area.height - grip.height;
}
const between = (low: number, value: number, high: number): number =>
  Math.max(low, Math.min(high, value));
