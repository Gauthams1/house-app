import type { Element } from '@house/editor-state';
import {
  drawnCorner,
  movedTo,
  resized,
  turnedTo,
  wallLength,
} from '@house/project-model';
import type { Opening } from '@house/project-model';
/** Everything about an element that is a number. */
export type MeasureId =
  | 'width'
  | 'depth'
  | 'x'
  | 'y'
  | 'rotation'
  | 'thickness'
  | 'elevation'
  | 'openingHeight'
  | 'sill'
  | 'offset'
  | 'remaining'
  | 'wallThickness'
  | 'wallHeight'
  | 'landing';
interface Measure {
  label: string;
  /** An angle; everything else is a length. */
  unit?: '°';
  /** Metres or degrees. */
  read: (e: Element, all: Element[]) => number;
  write: (e: Element, value: number, all: Element[]) => Element;
}
export const wallDefaults = {
  finishes: { interior: 'plaster', exterior: 'brick', thickness: 0.2 },
  height: 2.8,
};
export function hostOf(e: Element, all: Element[]): Element | undefined {
  return all.find((r): boolean => r.id === e.opening?.roomId && r.kind === 'room');
}
/** Length of the wall that carries this door or window. */
export function carrierLength(e: Element, all: Element[]): number {
  const host = hostOf(e, all);
  return host && e.opening ? wallLength(host, e.opening.wall) : 0;
}
export function withOpening(e: Element, change: Partial<Opening>): Element {
  return e.opening ? { ...e, opening: { ...e.opening, ...change } } : e;
}
/** A door or window grows along its wall; everything else keeps its drawn corner. */
function sized(
  e: Element,
  size: Partial<Pick<Element, 'width' | 'depth'>>,
  all: Element[],
): Element {
  return e.opening ? { ...e, ...size } : resized(e, size, all);
}
export const measures: Record<MeasureId, Measure> = {
  width: {
    label: 'Width',
    read: (e) => e.width,
    write: (e, width, all) => sized(e, { width }, all),
  },
  depth: {
    label: 'Depth',
    read: (e) => e.depth,
    write: (e, depth, all) => sized(e, { depth }, all),
  },
  x: {
    label: 'X position',
    read: (e) => drawnCorner(e).x,
    write: (e, x, all) => movedTo(e, { x }, all),
  },
  y: {
    label: 'Y position',
    read: (e) => drawnCorner(e).y,
    write: (e, y, all) => movedTo(e, { y }, all),
  },
  rotation: {
    label: 'Rotation',
    unit: '°',
    read: (e) => e.rotation,
    write: turnedTo,
  },
  thickness: {
    label: 'Height / thickness',
    read: (e) => e.height ?? 0.2,
    write: (e, height) => ({ ...e, height }),
  },
  elevation: {
    label: 'Height above floor',
    read: (e) => e.architecture?.offset ?? 0,
    write: (e, offset) =>
      e.architecture ? { ...e, architecture: { ...e.architecture, offset } } : e,
  },
  openingHeight: {
    label: 'Opening height',
    read: (e) => e.opening?.height ?? 0,
    write: (e, height) => withOpening(e, { height }),
  },
  sill: {
    label: 'Sill height',
    read: (e) => e.opening?.sill ?? 0,
    write: (e, sill) => withOpening(e, { sill }),
  },
  offset: {
    label: 'Offset along wall',
    read: (e) => e.opening?.offset ?? 0,
    write: (e, offset) => withOpening(e, { offset }),
  },
  remaining: {
    label: 'Remaining wall',
    read: (e, all) => carrierLength(e, all) - (e.opening?.offset ?? 0) - e.width,
    write: (e, rest, all) =>
      withOpening(e, { offset: Math.max(0, carrierLength(e, all) - e.width - rest) }),
  },
  wallThickness: {
    label: 'Wall thickness',
    read: (e) => (e.finishes ?? wallDefaults.finishes).thickness,
    write: (e, thickness) => ({
      ...e,
      finishes: { ...(e.finishes ?? wallDefaults.finishes), thickness },
    }),
  },
  wallHeight: {
    label: 'Wall height',
    read: (e) => e.height ?? wallDefaults.height,
    write: (e, height) => ({ ...e, height }),
  },
  landing: {
    label: 'Landing length',
    read: (e) => e.circulation?.landing ?? 0,
    write: (e, landing) =>
      e.circulation ? { ...e, circulation: { ...e.circulation, landing } } : e,
  },
};
