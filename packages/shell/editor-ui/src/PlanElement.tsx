import { PlanRoomWalls } from './PlanRoomWalls';
import type { usePlanDrag } from './usePlanDrag';
import { usePreferences } from '@house/editor-react';
import type { ReactElement } from 'react';
import type { Element } from '@house/editor-state';
import { ElementShape, ElementLabel } from './ElementShape';
interface Props {
  element: Element;
  selected: boolean;
  select: (id: string) => void;
  menu: (id: string) => void;
  elements: Element[];
  drag?: ReturnType<typeof usePlanDrag> | undefined;
}
export function PlanElement({
  element: e,
  selected,
  select,
  menu,
  elements,
  drag,
}: Props): ReactElement {
  const labels = usePreferences().showLabels;
  return (
    <g
      className={`plan-element ${e.kind} ${selected ? 'selected' : ''}`}
      role="button"
      tabIndex={0}
      aria-label={`Select ${e.id} ${e.name}`}
      aria-pressed={selected}
      onPointerDown={(event): void => {
        drag?.start(event, e);
      }}
      onPointerMove={drag?.move}
      onPointerUp={drag?.end}
      onPointerCancel={drag?.cancel}
      onClick={(): void => {
        select(e.id);
      }}
      onKeyDown={(event): void => {
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault();
          select(e.id);
        }
        if (event.key === 'F10' && event.shiftKey) {
          event.preventDefault();
          menu(e.id);
        }
      }}
      onContextMenu={(): void => {
        menu(e.id);
      }}
      transform={`translate(${String(e.x * 50)} ${String(e.y * 50)}) rotate(${String(e.rotation)})`}
    >
      <ElementShape element={e} />
      {e.kind === 'room' && <PlanRoomWalls room={e} elements={elements} />}
      {labels && selected && e.kind !== 'room' && <ElementLabel element={e} />}
    </g>
  );
}
