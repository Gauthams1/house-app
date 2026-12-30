import { useSyncExternalStore } from 'react';
import { assetCatalog, shortAssetName } from '@house/editor-state';
import { Observable } from '../observable';
import { isDrawn, useHand } from './hand';
import type { Hand } from './hand';
/** What the drawing knows about the place the piece in hand is at. */
export interface HandPlace {
  /** Why it cannot be set down here; empty when it can. */
  problem: string;
  /** A sentence about the place itself, such as the wall a door is on. */
  spot: string;
}
const nowhere: HandPlace = { problem: '', spot: '' };
const place = new Observable<HandPlace>(
  nowhere,
  (a, b): boolean => a.problem === b.problem && a.spot === b.spot,
);
/** The drawing reports here; the strip below it reads the sentence. */
export function reportHand(next: Partial<HandPlace>): void {
  place.set({ ...nowhere, ...next });
}
/** Longest sentence that the strip under the drawing has room for. */
const MOST = 60;
/** One sentence about the piece in hand: what is wrong here, where it is, or what to do. */
export function handHint(hand: Hand, problem = '', spot = ''): string {
  if (problem) return problem;
  if (spot) return spot;
  if (isDrawn(hand)) return 'Click to set it down, or drag to draw it. Escape cancels.';
  const asset = assetCatalog.find((a): boolean => a.id === hand.item);
  const named = asset
    ? `Click to set down ${shortAssetName(asset.name)}. Escape cancels.`
    : '';
  return named && named.length <= MOST ? named : 'Click to set it down. Escape cancels.';
}
/** The sentence for the strip under the plan, or undefined with empty hands. */
export function useHandHint(): string | undefined {
  const hand = useHand();
  const { problem, spot } = useSyncExternalStore(place.subscribe, place.get, place.get);
  return hand ? handHint(hand, problem, spot) : undefined;
}
