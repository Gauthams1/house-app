import { referenceVilla } from '@house/project-model';
import type { Hand } from '@house/editor-react';
import type { Element } from '@house/editor-state';
import type { Point } from '@house/scene';
import { pieceAt } from './piece-at';
import type { PlacedPiece, Surroundings } from './piece-at';
import { snapFloor } from './snap-lines';
import type { SnapMode } from './snap-lines';
const villa = referenceVilla('Villa');
/** The ground floor: walls 0.16 m, Bedroom 2 from 3 to 7.4 m across and 11 to 15.8 m deep. */
export const villaFloor = snapFloor({ ...villa, activeLevel: 'G' });
export const around = (mode: SnapMode = 'pointer', floor = villaFloor): Surroundings => ({
  floor,
  snap: { mode, reach: mode === 'keys' ? 0.045 : 0.2 },
  finish: 'stone',
});
export const room = (id: string, box: Partial<Element> = {}): Element => ({
  ...{ id, name: id, kind: 'room', x: 0, y: 0, width: 5, depth: 4 },
  ...{ rotation: 0, material: 'stone' },
  ...box,
});
export const inHand = (tool: Hand['tool'], width: number, depth: number): Hand => ({
  tool,
  width,
  depth,
});
export function held(
  hand: Hand,
  at: Point,
  { turned = 0, ...rest }: { turned?: number } & Partial<Surroundings> = {},
): PlacedPiece | undefined {
  return pieceAt(hand, { at, turned }, { ...around(), ...rest });
}
