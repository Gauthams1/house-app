/** Widths in pixels. */
export const trayWidth = { least: 220, usual: 288, most: 400, step: 10 };
/** In a window narrower than this, both trays are rails and one of them is open. */
const NARROW = 1180;
const RAILS = 64 + 48;
/** What a tray always leaves for the drawing. */
const DRAWING = 336;
const between = (low: number, value: number, high: number): number =>
  Math.max(low, Math.min(high, value));
export function isNarrow(windowWidth: number): boolean {
  return windowWidth < NARROW;
}
/** The widest a tray may be on screen. The width that was chosen stays for a larger window. */
export function widestTray(windowWidth: number): number {
  if (!isNarrow(windowWidth)) return trayWidth.most;
  return between(trayWidth.least, windowWidth - RAILS - DRAWING, trayWidth.most);
}
export function clampWidth(width: number, most = trayWidth.most): number {
  return between(trayWidth.least, Math.round(width), most);
}
