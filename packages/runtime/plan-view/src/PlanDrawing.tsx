import { useId } from 'react';
import type { CSSProperties, ReactElement } from 'react';
import type { Element } from '@house/editor-state';
import { useLevelName, usePreferences, useWorkspace } from '@house/editor-react';
import { NorthArrow, ScaleBar, SelectionTag } from './annotations/DrawingAids';
import { PlanDimensions } from './annotations/PlanDimensions';
import { PlanRoomLabels } from './annotations/PlanRoomLabels';
import { ArrivalDrawing } from './ArrivalDrawing';
import { planBounds } from './plan-bounds';
import { isDetailed, pixelsPerMetre, UNITS, viewTransform } from './plan-camera';
import type { PlanView } from './plan-camera';
import { planEvents } from './plan-events';
import type { PlanActions } from './plan-events';
import { PlanLayers } from './PlanLayers';
import { FloorPatterns } from './shapes/FloorPatterns';
import { SiteDrawing } from './SiteDrawing';
interface Props extends PlanActions {
  elements: Element[];
  selected: string;
  view: PlanView;
}
export function PlanDrawing({
  elements,
  selected,
  view,
  ...actions
}: Props): ReactElement {
  const { width, height } = view.size;
  const { showLabels } = usePreferences();
  const { building, elements: all, activeLevel } = useWorkspace();
  const chosen = elements.find((e): boolean => e.id === selected);
  const prefix = useId();
  return (
    <svg
      className="plan"
      viewBox={`0 0 ${String(width)} ${String(height)}`}
      aria-label={`${useLevelName()} plan`}
      {...drawingScale(view)}
    >
      <FloorPatterns prefix={prefix} />
      <g
        data-model-space
        transform={viewTransform(view)}
        {...planEvents(elements, actions)}
      >
        {building && <SiteDrawing building={building} />}
        <ArrivalDrawing elements={all} level={activeLevel} building={building} />
        <PlanLayers
          elements={elements}
          building={building}
          selected={selected}
          prefix={prefix}
          interactive
        />
      </g>
      <g className="plan-annotations">
        <PlanDimensions elements={elements} view={view} />
        <PlanRoomLabels elements={elements} view={view} selected={selected} />
        {showLabels && chosen && chosen.kind !== 'room' && (
          <SelectionTag
            element={chosen}
            view={view}
            houseTop={planBounds(elements).minY}
          />
        )}
        <NorthArrow x={width - 30} y={42} />
        <ScaleBar view={view} />
      </g>
    </svg>
  );
}
/** Styles read these: one screen pixel in drawing units, and how much detail to show. */
export function drawingScale(view: PlanView): {
  style: CSSProperties;
  'data-detail': 'low' | 'full';
} {
  return {
    style: { '--px': UNITS / pixelsPerMetre(view) } as CSSProperties,
    'data-detail': isDetailed(view) ? 'full' : 'low',
  };
}
