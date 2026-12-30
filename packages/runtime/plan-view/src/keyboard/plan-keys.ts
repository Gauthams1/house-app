import type { Point } from '@house/project-model';
/** What a key does on the drawing. */
export type PlanKey =
  | { does: 'go'; to: 'next' | 'previous' | 'first' | 'last' }
  | { does: 'nudge'; by: Point }
  | { does: 'select' | 'menu' | 'delete' | 'turn' | 'cancel' };
type Press = Pick<KeyboardEvent, 'key' | 'metaKey' | 'ctrlKey' | 'altKey' | 'shiftKey'>;
const arrows: Record<string, Point> = {
  ArrowLeft: { x: -1, y: 0 },
  ArrowRight: { x: 1, y: 0 },
  ArrowUp: { x: 0, y: -1 },
  ArrowDown: { x: 0, y: 1 },
};
const plain: Record<string, PlanKey> = {
  Home: { does: 'go', to: 'first' },
  End: { does: 'go', to: 'last' },
  Enter: { does: 'select' },
  ' ': { does: 'select' },
  ContextMenu: { does: 'menu' },
  Delete: { does: 'delete' },
  Backspace: { does: 'delete' },
  r: { does: 'turn' },
  R: { does: 'turn' },
};
/** Steps of the arrow keys with ⌘, in metres. */
const STEP = { usual: 0.1, shift: 1 };
export function planKey(press: Press): PlanKey | undefined {
  // ⌘ or ⌥ may still be held from the drag that Escape is to end.
  if (press.key === 'Escape') return { does: 'cancel' };
  if (press.altKey) return undefined;
  const arrow = arrows[press.key];
  if (arrow) return arrowKey(arrow, press);
  if (press.metaKey || press.ctrlKey) return undefined;
  return plain[press.shiftKey && press.key === 'F10' ? 'ContextMenu' : press.key];
}
function arrowKey({ x, y }: Point, { metaKey, ctrlKey, shiftKey }: Press): PlanKey {
  if (!metaKey && !ctrlKey) return { does: 'go', to: x + y > 0 ? 'next' : 'previous' };
  const step = shiftKey ? STEP.shift : STEP.usual;
  return { does: 'nudge', by: { x: x * step, y: y * step } };
}
