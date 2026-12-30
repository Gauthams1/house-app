import type { CSSProperties } from 'react';
import type { HouseScene } from './house-scene';
import { project } from './projection';
/**
 * One em to a metre: drawings that share a font size share a scale. A stylesheet can read
 * the size from --model-width and --model-height to fit a drawing into a box.
 */
export function sizeInMetres([, , width, height]: HouseScene['viewBox']): CSSProperties {
  const [wide, high] = [width.toFixed(2), height.toFixed(2)];
  return {
    ...{ '--model-width': wide, '--model-height': high },
    width: `${wide}em`,
    height: `${high}em`,
  };
}
/** Metres from west to east, and from north to south. */
export interface PlotSize {
  width?: number | undefined;
  depth?: number | undefined;
}
/** For a plot that nobody gave a size. */
export const usualPlot = { width: 24, depth: 20 };
/** What the outline of a plot with no house on it takes, with room for its line. */
export function plotBox(plot: PlotSize): HouseScene['viewBox'] {
  const { width = usualPlot.width, depth = usualPlot.depth } = plot;
  const right = project({ x: width, y: depth }, 0).x;
  return [-0.3, -width / 2 - 0.3, right + 0.6, (width + depth) / 2 + 0.6];
}
/** Size of the drawing of an empty plot in metres, beside `modelSize` for a house. */
export function emptyPlotSize(plot: PlotSize = {}): { width: number; height: number } {
  const [, , width, height] = plotBox(plot);
  return { width, height };
}
