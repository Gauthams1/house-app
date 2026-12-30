import type { KeyboardEvent, MouseEvent, PointerEvent, SyntheticEvent } from 'react';
import type { Element } from '@house/editor-state';
import type { PlanDrag } from './usePlanDrag';
export interface PlanActions {
  select: (id: string) => void;
  menu: (id: string) => void;
  drag: PlanDrag;
}
interface PlanEvents {
  onPointerDown: (event: PointerEvent<SVGGElement>) => void;
  onPointerMove: (event: PointerEvent<SVGGElement>) => void;
  onPointerUp: (event: PointerEvent<SVGGElement>) => void;
  onPointerCancel: () => void;
  onClick: (event: MouseEvent) => void;
  onContextMenu: (event: MouseEvent) => void;
  onKeyDown: (event: KeyboardEvent) => void;
}
/** One set of handlers for the whole drawing, so elements render only when they change. */
export function planEvents(
  elements: Element[],
  { select, menu, drag }: PlanActions,
): PlanEvents {
  const under = (event: SyntheticEvent): Element | undefined => {
    const target = event.target instanceof globalThis.Element ? event.target : undefined;
    const id = target?.closest('.plan-element')?.getAttribute('data-id');
    return elements.find((e): boolean => e.id === id);
  };
  const on =
    (action: (id: string) => void) =>
    (event: SyntheticEvent): void => {
      const element = under(event);
      if (element) action(element.id);
    };
  return {
    onPointerDown: (event): void => {
      const element = under(event);
      if (element) drag.start(event, element);
    },
    onPointerMove: drag.move,
    onPointerUp: drag.end,
    onPointerCancel: drag.cancel,
    onClick: on(select),
    onContextMenu: on(menu),
    onKeyDown: (event): void => {
      const action = keyAction(event, select, menu);
      if (!action) return;
      event.preventDefault();
      on(action)(event);
    },
  };
}
function keyAction(
  { key, shiftKey }: KeyboardEvent,
  select: PlanActions['select'],
  menu: PlanActions['menu'],
): ((id: string) => void) | undefined {
  if (key === 'Enter' || key === ' ') return select;
  return key === 'F10' && shiftKey ? menu : undefined;
}
