import { useSyncExternalStore } from 'react';
import { assetCatalog, shortAssetName } from '@house/editor-state';
import { Observable } from '../observable';
import { isDrawn, useHand } from './hand';
import type { Hand } from './hand';
/** What the drawing knows about the place the piece in hand is at. */
export interface HandPlace {
  /** Why it cannot be set down here; empty when it can. */
  problem: string;
  /** About the place itself, such as the wall a door is on: a sentence a line, best first. */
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
const setDown = ['Click to set it down. Escape cancels.', 'Click to set it down.'];
const draw = [
  'Click to set it down, or drag to draw it. Escape cancels.',
  'Click to set it down, or drag to draw it.',
  'Click to set it down.',
];
/** Sentences about the piece in hand, best first: where it is, then what to do with it. */
export function handHints(hand: Hand, spot = ''): string[] {
  const where = spot.split('\n').filter(Boolean);
  return [...where, ...(isDrawn(hand) ? draw : [...byName(hand), ...setDown])];
}
/** Names a library item, unless its name is too long for the strip. */
function byName({ item }: Hand): string[] {
  const asset = assetCatalog.find((a): boolean => a.id === item);
  if (!asset) return [];
  const sentence = `Click to set down ${shortAssetName(asset.name)}. Escape cancels.`;
  return sentence.length > MOST ? [] : [sentence];
}
export interface HandHint {
  /** Why the piece cannot be set down here. */
  problem: string | undefined;
  /** Sentences for the strip under the plan, best first. It shows the first that fits. */
  hand: string[];
}
/** What the strip under the plan has to say, or undefined with empty hands. */
export function useHandHint(): HandHint | undefined {
  const hand = useHand();
  const { problem, spot } = useSyncExternalStore(place.subscribe, place.get, place.get);
  return hand
    ? { problem: problem || undefined, hand: handHints(hand, spot) }
    : undefined;
}
