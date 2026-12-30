import { roomBounds } from '@house/project-model';
import type { Building, BuildingLevel } from '@house/project-model';
import type { Element } from '../workspace-data';
/** Values that work, with the words that introduce them: "The house can be". */
export interface ValueRange {
  why: string;
  lo: number;
  hi: number;
}
/** Longest side of a plot or house in the model, in metres. */
const MOST = 200;
/** The model's limits for the height of a floor. */
const heights = { why: 'Enter', lo: 2, hi: 10 };
const between = (why: string, lo: number, hi: number): ValueRange => ({
  why,
  lo: Math.max(0, lo),
  hi: Math.max(0, lo, hi),
});
export type PlotField = 'width' | 'depth' | 'front' | 'rear' | 'left' | 'right';
/** What a plot can measure around this house, and how far its setbacks can come in. */
export function plotRanges({
  plot,
  footprint: f,
}: Building): Record<PlotField, ValueRange> {
  const around = 'Around the house and its setbacks, the plot can be';
  const upTo = (free: number): ValueRange =>
    between('Up to the house there is room for', 0, free);
  return {
    width: between(around, f.x + f.width + plot.right, MOST),
    depth: between(around, f.y + f.depth + plot.rear, MOST),
    front: upTo(f.y),
    left: upTo(f.x),
    rear: upTo(plot.depth - f.y - f.depth),
    right: upTo(plot.width - f.x - f.width),
  };
}
export type HouseField = 'x' | 'y' | 'width' | 'depth';
/** What the house can measure around its rooms, and where it can stand on the plot. */
export function houseRanges(
  { plot, footprint: f }: Building,
  elements: Element[],
): Record<HouseField, ValueRange> {
  const rooms = elements.filter((e) => e.kind === 'room').map(roomBounds);
  const right = Math.max(f.x, ...rooms.map((r) => r.right));
  const bottom = Math.max(f.y, ...rooms.map((r) => r.bottom));
  const size = 'Between its rooms and the setbacks, the house can be';
  const place = 'Inside the setbacks there is room for';
  return {
    x: between(place, plot.left, plot.width - plot.right - f.width),
    y: between(place, plot.front, plot.depth - plot.rear - f.depth),
    width: between(size, Math.max(0.01, right - f.x), plot.width - plot.right - f.x),
    depth: between(size, Math.max(0.01, bottom - f.y), plot.depth - plot.rear - f.y),
  };
}
/** How high a floor can lie: it stays between the floors below and above it. */
export function floorRanges(
  floor: BuildingLevel,
  levels: BuildingLevel[],
): Record<'elevation' | 'height', ValueRange> {
  const others = levels.filter((l) => l.id !== floor.id).map((l) => l.elevation);
  const below = others.filter((e) => e < floor.elevation);
  const above = others.filter((e) => e > floor.elevation);
  return {
    elevation: {
      why: 'Between the floors next to it, this can be',
      lo: Math.max(-100, ...below) + 0.01,
      hi: Math.min(100, ...above) - 0.01,
    },
    height: heights,
  };
}
