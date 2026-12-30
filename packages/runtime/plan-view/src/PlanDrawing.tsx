import { useId } from 'react';
import type { CSSProperties, ReactElement } from 'react';
import type { Element } from '@house/editor-state';
import type { Box } from '@house/project-model';
import {
  useLevelName,
  usePlanParts,
  usePreferences,
  useWorkspace,
} from '@house/editor-react';
import { NorthArrow, ScaleBar } from './annotations/DrawingAids';
import { PlanDimensions } from './annotations/PlanDimensions';
import { PlanRoomLabels } from './annotations/PlanRoomLabels';
import { ArrivalDrawing } from './ArrivalDrawing';
import { isDetailed, pixelsPerMetre, UNITS, viewTransform } from './plan-camera';
import type { PlanView } from './plan-camera';
import { PlanGrid } from './grid/PlanGrid';
import { gridPatch } from './grid/grid-patch';
import { startOf } from './plan-bounds';
import { PlanLayers } from './PlanLayers';
import { FloorPatterns } from './shapes/FloorPatterns';
import { SiteDrawing } from './SiteDrawing';
interface Props {
  elements: Element[];
  selected: string;
  view: PlanView;
  /** Boxes over the drawing, in pixels, that no text may cover, and what is selected. */
  figures?: Box[] | undefined;
  avoid?: Box[] | undefined;
}
export function PlanDrawing({
  elements,
  selected,
  view,
  figures,
  avoid,
}: Props): ReactElement {
  const { width, height } = view.size;
  const { names, dimensions, grid } = usePlanParts();
  const { building, elements: all, activeLevel } = useWorkspace();
  const start = startOf({ elements, building, activeLevel });
  const prefix = useId();
  return (
    <svg
      className="plan"
      viewBox={`0 0 ${String(width)} ${String(height)}`}
      aria-label={`${useLevelName()} plan`}
      {...drawingScale(view)}
    >
      <FloorPatterns prefix={prefix} />
      <g data-model-space transform={viewTransform(view)}>
        {building && <SiteDrawing building={building} start={start} />}
        {grid && <PlanGrid {...gridPatch(view)} />}
        <ArrivalDrawing elements={all} level={activeLevel} building={building} />
        <PlanLayers
          elements={elements}
          building={building}
          selected={selected}
          prefix={prefix}
          format={usePreferences()}
        />
      </g>
      <g className="plan-annotations">
        {dimensions && (
          <PlanDimensions {...{ elements, view }} avoid={figures} ground={start?.frame} />
        )}
        {names && <PlanRoomLabels {...{ elements, view, selected, avoid }} />}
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
