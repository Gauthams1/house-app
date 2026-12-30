import {
  changedElements,
  draggedElement,
  projectFileSchema,
  rotatePoint,
} from '@house/project-model';
import type { Building } from '@house/project-model';
import { validElement } from '@house/editor-state';
import type { Element, Preferences } from '@house/editor-state';
import { openingWall } from '../geometry/opening-wall';
import { clearances, isSide, sideTurns } from './clearance';
import type { Side } from './clearance';
import type { Figure, FigureKey, Floor } from './element-figures';
import { clamp } from './figure-line';
import { displayStep, measureText, parseMeasure } from './measure';
/** What an edit is checked against. */
export interface House {
  /** Everything, on all floors. */
  all: Element[];
  /** The open floor. */
  floor: Floor;
  preferences: Preferences;
}
/** The changed element, or one sentence that says why it stays as it is. */
export type Outcome =
  { next: Element; reason?: undefined } | { next?: undefined; reason: string };
interface Limits {
  low: number;
  high: number;
  /** Start of the sentence that names the limits. */
  lead: string;
}
/** What a person typed into a figure. The same value again changes nothing. */
export function typed(e: Element, figure: Figure, text: string, house: House): Outcome {
  const { preferences } = house;
  const shown = measureText(figure.value, preferences);
  const metres = parseMeasure(text, preferences.units);
  const outcome =
    metres === undefined
      ? { reason: 'Enter a number.' }
      : text.trim() === shown || Math.abs(metres - figure.value) < 0.0005
        ? { next: e }
        : applyFigure(e, figure.key, metres, house);
  return outcome.next
    ? outcome
    : { reason: `${outcome.reason} Kept at ${shown} ${preferences.units}.` };
}
/** Gives one measure of an element a new value, in metres. */
export function applyFigure(
  e: Element,
  key: FigureKey,
  value: number,
  { all, floor, preferences }: House,
): Outcome {
  const limits = limitsOf(e, key, floor);
  // Limits are shown rounded, so a value may miss them by half of the last digit.
  const slack = displayStep(preferences) * 0.51;
  if (value < limits.low - slack || value > limits.high + slack)
    return { reason: rangeText(limits, preferences) };
  const next = edited(e, key, clamp(value, limits.low, limits.high), floor);
  return fits(next, all, floor.building) ? { next } : { reason: refusal(e) };
}
function rangeText({ low, high, lead }: Limits, preferences: Preferences): string {
  const { units } = preferences;
  if (high === Infinity)
    return `${lead} ${measureText(low, preferences)} ${units} or more.`;
  const [from, to] = [low, high].map((v) => measureText(v, preferences));
  return `${lead} ${from ?? ''} to ${to ?? ''} ${units}.`;
}
function limitsOf(e: Element, key: FigureKey, floor: Floor): Limits {
  if (e.opening) return openingLimits(e, key, floor.elements);
  if (isSide(key)) return clearLimits(e, key, floor);
  if (e.kind === 'room' && (key === 'width' || key === 'depth'))
    return roomLimits(e, key, floor);
  const high = e.kind === 'component' || e.kind === 'ramp' ? 200 : 20;
  return { low: 0.02, high, lead: 'Enter' };
}
function openingLimits(e: Element, key: FigureKey, elements: Element[]): Limits {
  const { length = 0, taken = [] } = openingWall(e, elements) ?? {};
  if (key !== 'width')
    return { low: 0, high: length - e.width, lead: 'On this wall it can be' };
  const start = e.opening?.offset ?? 0;
  const next = taken.map((o) => o.offset).filter((at): boolean => at > start);
  return {
    low: Math.min(0.4, e.width),
    high: Math.min(length, ...next) - start,
    lead: 'This wall has room for',
  };
}
const facing: Record<Side, Side> = {
  left: 'right',
  right: 'left',
  front: 'back',
  back: 'front',
};
function clearLimits(e: Element, side: Side, floor: Floor): Limits {
  const free = clearances(e, floor);
  const here = free.find((c): boolean => c.side === side)?.distance ?? 0;
  const there = free.find((c): boolean => c.side === facing[side])?.distance;
  if (there === undefined) return { low: 0, high: Infinity, lead: 'Enter' };
  return { low: 0, high: here + there, lead: 'Here it can be' };
}
const roomWalls = { width: ['north', 'south'], depth: ['west', 'east'] };
function roomLimits(e: Element, key: Size, floor: Floor): Limits {
  const house = floor.building?.footprint;
  const ends = floor.elements.flatMap((o) =>
    o.opening?.roomId === e.id && roomWalls[key].includes(o.opening.wall)
      ? [o.opening.offset + o.width]
      : [],
  );
  const needs = Math.max(0, ...ends);
  const low = Math.max(needs, Math.min(1, e[key]));
  if (!house || e.rotation) return { low, high: 20, lead: 'A room can be' };
  const high =
    key === 'width' ? house.x + house.width - e.x : house.y + house.depth - e.y;
  return { low, high: Math.min(20, high), lead: 'Inside the house it can be' };
}
function edited(e: Element, key: FigureKey, value: number, floor: Floor): Element {
  if (isSide(key)) return shifted(e, key, value, floor);
  if (key === 'width' || key === 'depth') return resized(e, key, value, floor);
  if (!e.opening) return e;
  const length = openingWall(e, floor.elements)?.length ?? 0;
  const offset = key === 'offset' ? value : length - e.width - value;
  return { ...e, opening: { ...e.opening, offset: tidy(offset) } };
}
/** Moves an object until this much floor is free on one side. */
function shifted(e: Element, side: Side, value: number, floor: Floor): Element {
  const now = clearances(e, floor).find((c): boolean => c.side === side)?.distance ?? 0;
  const step = rotatePoint({ x: now - value, y: 0 }, e.rotation + sideTurns[side]);
  return draggedElement(
    e,
    { x: tidy(e.x + step.x), y: tidy(e.y + step.y) },
    floor.elements,
  );
}
type Size = 'width' | 'depth';
/**
 * Everything keeps its corner. Furniture is placed by its centre: it keeps the side that
 * stands against something, or else its west or north side.
 */
function resized(e: Element, key: Size, value: number, floor: Floor): Element {
  const next = { ...e, [key]: value };
  if (e.kind !== 'furniture') return next;
  const [low, high] =
    key === 'width' ? (['left', 'right'] as const) : (['back', 'front'] as const);
  const free = clearances(e, floor);
  const touches = (side: Side): boolean =>
    free.some((c): boolean => c.side === side && c.distance < 0.02);
  const out = rotatePoint(
    { x: (value - e[key]) / 2, y: 0 },
    e.rotation + sideTurns[high],
  );
  const eastOrSouth = (out.x + out.y) * (value - e[key]) > 0;
  const step = (touches(low) === touches(high) ? eastOrSouth : touches(low)) ? 1 : -1;
  return { ...next, x: tidy(e.x + out.x * step), y: tidy(e.y + out.y * step) };
}
/** Takes away what binary fractions add. The model lets things touch to this digit. */
export function tidy(value: number): number {
  return Math.round(value * 1e6) / 1e6;
}
/** True when the house accepts this element in place of the one it has now. */
export function fits(
  next: Element,
  all: Element[],
  building: Building | undefined,
): boolean {
  if (!validElement(next)) return false;
  try {
    const elements = changedElements(all, next);
    return projectFileSchema.safeParse({ version: 1, name: 'Edit', building, elements })
      .success;
  } catch {
    return false;
  }
}
/** Why an element cannot be there, in one short sentence. */
export function refusal(e: Element): string {
  if (e.opening) return 'Another door or window is in the way.';
  if (e.wallBindings) return 'Move the walls of this room instead.';
  if (e.kind === 'room') return 'A room has to stay inside the house.';
  if (e.kind === 'void') return 'It has to stay inside its room.';
  return e.architecture ? 'It has to stay inside the plot.' : 'It does not fit here.';
}
