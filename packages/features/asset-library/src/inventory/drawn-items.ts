import { Observable } from '@house/editor-react';
const drawn = new Observable<ReadonlySet<string>>(new Set());
/** Remembers that a thumbnail was drawn: it stays in memory until Home closes. */
export function noteDrawn(id: string): void {
  if (!drawn.get().has(id)) drawn.set(new Set([...drawn.get(), id]));
}
export function isDrawn(id: string): boolean {
  return drawn.get().has(id);
}
export function drawnItems(): number {
  return drawn.get().size;
}
export const subscribeDrawnItems = drawn.subscribe;
