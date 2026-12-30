import { useSyncExternalStore } from 'react';
import { partDefaults } from '@house/editor-state';
import type { PartType } from '@house/editor-state';
import { appSession, changeAppSession, subscribeAppSession } from '../app-session';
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
  | 'void'
  | 'asset';
/** The piece in hand. It follows the pointer until you set it down or put it away. */
export interface Hand {
  tool: HandTool;
  /** Type of the building part, or id of the library item. */
  item?: string | undefined;
  /** Size in metres, across and deep. */
  width: number;
  depth: number;
  /** Floor that a stair or ramp leads to. */
  to?: string | undefined;
  /** Room that a floor void is cut in. */
  roomId?: string | undefined;
  /** Pulled out of its panel with the button down: letting go sets it down. */
  dragged?: boolean | undefined;
}
const held = new Observable<Hand | null>(null);
/** A piece is set down on the plan, so picking one up in 3D shows the plan. */
export function pickUp(piece: Hand): void {
  changeAppSession({ view: 'plan' });
  held.set(piece);
}
export function putAway(): void {
  held.set(null);
}
/** Changes what is in hand, such as its size. Does nothing with empty hands. */
export function changeHand(change: Partial<Hand>): void {
  held.update((hand) => hand && { ...hand, ...change });
}
export const pieceInHand = held.get;
subscribeAppSession((): void => {
  const { page, view } = appSession();
  if (held.get() && (page !== 'design' || view !== 'plan')) putAway();
});
/** The piece in hand, or null. Nothing about it is in the document yet. */
export function useHand(): Hand | null {
  return useSyncExternalStore(held.subscribe, held.get, held.get);
}
/** Type of the building part in hand, or undefined for everything else. */
export function partInHand({ tool, item }: Hand): PartType | undefined {
  const type = tool === 'component' ? item : tool;
  return type && type in partDefaults ? (type as PartType) : undefined;
}
/** True when dragging on the plan draws its size. A column has one size and a door a wall. */
export function isDrawn(hand: Hand): boolean {
  const type = partInHand(hand);
  if (type) return partDefaults[type].shape !== 'point';
  return hand.tool === 'room' || hand.tool === 'void';
}
