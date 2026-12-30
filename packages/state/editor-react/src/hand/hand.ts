import { useSyncExternalStore } from 'react';
import { Observable } from '../observable';
/** What you can pick up in Build or in the library. */
export type HandTool =
  | 'room'
  | 'wall'
  | 'door'
  | 'window'
  | 'stair'
  | 'ramp'
  | 'component'
  | 'planting'
  | 'asset';
/** The piece in hand. It follows the pointer until you set it down or put it away. */
export interface Hand {
  tool: HandTool;
  /** Type of the building part or plant, or id of the library item. */
  item?: string | undefined;
  /** Size in metres, across and deep. */
  width: number;
  depth: number;
}
const held = new Observable<Hand | null>(null);
export function pickUp(piece: Hand): void {
  held.set(piece);
}
export function putAway(): void {
  held.set(null);
}
export const pieceInHand = held.get;
/** The piece in hand, or null. Nothing about it is in the document yet. */
export function useHand(): Hand | null {
  return useSyncExternalStore(held.subscribe, held.get);
}
