import type { Preferences } from '@house/editor-state';
import type { Box } from '@house/project-model';
import { around } from '../model/storeys';
import { FIGURES } from './dimensions';
import type { Extent } from './floor-content';
import type { Placement } from './placement';
type Sheet = Preferences['sheet'];
export interface Paper {
  width: number;
  height: number;
  /** Width of the strip along the right edge that holds the title block. */
  strip: number;
}
/** Landscape, in millimetres. */
export const papers: Record<Sheet, Paper> = {
  A3: { width: 420, height: 297, strip: 62 },
  A4: { width: 297, height: 210, strip: 52 },
};
/** From the edge of the paper to the frame, and from the frame to the drawing. */
const MARGIN = 10;
const CLEAR = 4;
export function stripBox(sheet: Sheet): Box {
  const { width, height, strip } = papers[sheet];
  const right = width - MARGIN;
  return { x: right - strip, y: MARGIN, right, bottom: height - MARGIN };
}
export function frameBox(sheet: Sheet): Box {
  return { ...stripBox(sheet), x: MARGIN };
}
/** Where the plan may lie. */
export function drawingArea(sheet: Sheet): Box {
  const { x, y, bottom } = stripBox(sheet);
  return {
    x: MARGIN + CLEAR,
    y: y + CLEAR,
    right: x - CLEAR,
    bottom: bottom - CLEAR,
  };
}
/** Scales drawings are made at. The last ones are for plots that fit no other way. */
const scales = [50, 75, 100, 125, 150, 200, 250, 500, 1000, 2000, 5000];
export interface Layout {
  /** The scale really used: 100 for 1:100. */
  scale: number;
  paper: Placement;
  /** The garden and the plot found a place too. */
  garden: boolean;
}
/**
 * Keeps the wanted scale when the house and its figures fit, else takes the next one that
 * does. Nothing is ever cut off, and the drawing stands in the middle.
 */
export function layOut(extent: Extent, sheet: Sheet, wanted: number): Layout {
  const area = drawingArea(sheet);
  const fits = (scale: number, garden: boolean): boolean => {
    const { x, y, right, bottom } = needed(extent, garden, 1000 / scale);
    return right - x <= area.right - area.x && bottom - y <= area.bottom - area.y;
  };
  const scale = scales.find((s): boolean => s >= wanted && fits(s, false)) ?? 5000;
  const garden = fits(scale, true);
  const perMetre = 1000 / scale;
  const middle = scaled((garden ? extent.plot : undefined) ?? extent.house, perMetre);
  const all = needed(extent, garden, perMetre);
  const x = placed([middle.x, middle.right], [all.x, all.right], [area.x, area.right]);
  const y = placed([middle.y, middle.bottom], [all.y, all.bottom], [area.y, area.bottom]);
  return { scale, garden, paper: { x, y, angle: 0, scale: perMetre } };
}
/** Millimetres taken by the house with the figures north and west of it, and the garden. */
function needed({ house, all }: Extent, garden: boolean, perMetre: number): Box {
  const box = scaled(house, perMetre);
  const figured = { ...box, x: box.x - FIGURES, y: box.y - FIGURES };
  return garden ? around(figured, scaled(all, perMetre)) : figured;
}
export function scaled(box: Box, by: number): Box {
  return { x: box.x * by, y: box.y * by, right: box.right * by, bottom: box.bottom * by };
}
type Range = [start: number, end: number];
/** Shift that brings the middle to the middle, or as near as everything else allows. */
function placed(middle: Range, all: Range, area: Range): number {
  const centred = (area[0] + area[1] - middle[0] - middle[1]) / 2;
  return Math.min(area[1] - all[1], Math.max(area[0] - all[0], centred));
}
