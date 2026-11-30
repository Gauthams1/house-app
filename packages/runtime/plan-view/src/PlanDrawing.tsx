import { PlanRoomLabels } from './PlanRoomLabels';
import { planOrder } from './plan-order';
import { ArrivalDrawing } from './ArrivalDrawing';
import { NorthArrow } from './NorthArrow';
import { useLevelName } from '@house/editor-react';
import { PlotDrawing } from './PlotDrawing';
import type { Pan, PlanBounds } from './plan-bounds';
import type { usePlanDrag } from './usePlanDrag';
import { PlanDimensions } from './PlanDimensions';
import { planBounds, planTransform } from './plan-bounds';
import type { ReactElement } from 'react';
import type { Element } from '@house/editor-state';
import { MaterialPatterns } from './MaterialPatterns';
import { PlanElement } from './PlanElement';
interface Props {
  elements: Element[];
  selected: string;
  select: (id: string) => void;
  menu: (id: string) => void;
  zoom: number;
  pan?: Pan;
  frame?: PlanBounds;
  drag?: ReturnType<typeof usePlanDrag>;
}
export function PlanDrawing({
  elements,
  selected,
  select,
  menu,
  zoom,
  pan,
  drag,
  frame,
}: Props): ReactElement {
  const bounds = planBounds(elements);
  return (
    <svg className="plan" viewBox="0 0 800 580" aria-label={`${useLevelName()} plan`}>
      <MaterialPatterns />
      <g data-model-space transform={planTransform(frame ?? bounds, zoom, pan)}>
        <PlotDrawing />
        <ArrivalDrawing />
        {planOrder(elements).map((item): ReactElement => (
          <PlanElement
            key={item.id}
            element={item}
            selected={item.id === selected}
            select={select}
            menu={menu}
            elements={elements}
            drag={drag}
          />
        ))}
        <PlanRoomLabels
          elements={elements}
          selected={selected}
          scale={
            zoom * Math.min(1, 12 / (frame ?? bounds).width, 8 / (frame ?? bounds).depth)
          }
        />
        {elements.some((e): boolean => e.kind === 'room') && (
          <PlanDimensions bounds={bounds} />
        )}
      </g>
      <NorthArrow />
    </svg>
  );
}
