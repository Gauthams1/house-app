import type { Element } from '@house/editor-state';
export function planOrder(elements: Element[]): Element[] {
  return [...elements].sort((a, b): number => rank(a) - rank(b));
}
function rank(e: Element): number {
  if (e.kind === 'void') return 4;
  if (e.kind === 'component') return 0;
  return e.kind === 'room' ? 1 : 2;
}
