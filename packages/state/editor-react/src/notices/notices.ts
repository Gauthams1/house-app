import { useSyncExternalStore } from 'react';
import { Observable } from '../observable';
/** One short sentence about what was just done. */
export interface Notice {
  text: string;
  /** Offers to take the last step back, for as long as it is the last one. */
  undo: boolean;
}
const shown = new Observable<Notice | null>(null);
/** Says something over the drawing for a few seconds. Problems that stay need an alert. */
export function notify(text: string, { undo = false } = {}): void {
  shown.set({ text, undo });
}
export function dismissNotice(): void {
  shown.set(null);
}
export function useNotice(): Notice | null {
  return useSyncExternalStore(shown.subscribe, shown.get);
}
