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
/** The piece you chose. It stays chosen when it is set down, so the next one is a click away. */
interface Choice {
  piece: Hand;
  inHand: boolean;
}
const choice = new Observable<Choice | null>(null);
/** A piece is set down on the plan, so picking one up in 3D shows the plan. */
export function pickUp(piece: Hand): void {
  changeAppSession({ view: 'plan' });
  choice.set({ piece, inHand: true });
}
/** Shows a tool with empty hands, because it has nothing to set down yet. */
export function chooseTool(piece: Hand): void {
  choice.set({ piece, inHand: false });
}
/** Empties the hand, such as after setting down. The tool stays chosen. */
export function letGo(): void {
  choice.update((now) => (now?.inHand ? { piece: now.piece, inHand: false } : now));
}
/** Empties the hand and closes the tool. False when there was nothing to put away. */
export function putAway(): boolean {
  return choice.set(null);
}
/** Changes the chosen piece, such as its size. Does nothing when nothing is chosen. */
export function changeHand(change: Partial<Hand>): void {
  choice.update((now) => now && { ...now, piece: { ...now.piece, ...change } });
}
const chosenPiece = (): Hand | null => choice.get()?.piece ?? null;
export function pieceInHand(): Hand | null {
  const now = choice.get();
  return now?.inHand ? now.piece : null;
}
subscribeAppSession((): void => {
  const { page, view } = appSession();
  if (page !== 'design') putAway();
  else if (view !== 'plan') letGo();
});
/** The piece in hand, or null. Nothing about it is in the document yet. */
export function useHand(): Hand | null {
  return useSyncExternalStore(choice.subscribe, pieceInHand, pieceInHand);
}
/** The piece you chose last, in hand or already set down. Null once it is put away. */
export function useChosenPiece(): Hand | null {
  return useSyncExternalStore(choice.subscribe, chosenPiece, chosenPiece);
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
