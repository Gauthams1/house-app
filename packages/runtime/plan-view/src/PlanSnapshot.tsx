import { useId, useRef } from 'react';
import type { ReactElement } from 'react';
import type { Element } from '@house/editor-state';
import type { Building, ProjectFile } from '@house/project-model';
import {
  useLevelName,
  usePlanParts,
  usePreferences,
  useVisibleWorkspace,
} from '@house/editor-react';
import { PlanDimensions } from './annotations/PlanDimensions';
import { PlanRoomLabels } from './annotations/PlanRoomLabels';
import { gridPatch } from './grid/grid-patch';
import { PlanGrid } from './grid/PlanGrid';
import { planBounds } from './plan-bounds';
import { viewTransform } from './plan-camera';
import type { PlanView } from './plan-camera';
import { drawingScale } from './PlanDrawing';
import { PlanLayers } from './PlanLayers';
import { savedFloor } from './saved-floor';
import { FloorPatterns } from './shapes/FloorPatterns';
import { SiteDrawing } from './SiteDrawing';
import { useElementSize } from './useElementSize';
interface Props {
  /** A saved project, drawn as its ground floor. Without it, the open floor is drawn. */
  file?: ProjectFile;
  /** Writes names and sizes on it. A saved project goes without them. */
  marks?: boolean;
  /** Shows the open floor as the canvas does: on its plot, at this zoom. */
  zoom?: number;
}
/** The same drawing without interaction. */
export function PlanSnapshot({ file, marks = !file, zoom }: Props): ReactElement {
  const open = useVisibleWorkspace();
  const host = useRef<HTMLDivElement>(null);
  const size = useElementSize(host, { width: 400, height: 280 });
  const elements = file ? savedFloor(file) : open.elements;
  const { building } = file ?? open;
  const view: PlanView = {
    size,
    frame: planBounds(elements),
    zoom: zoom ?? 1,
    pan: { x: 0, y: 0 },
    inset: marks ? undefined : 14,
  };
  const prefix = useId();
  const label = useLabel(file);
  return (
    <div className="plan-snapshot" ref={host}>
      <svg
        className="plan"
        viewBox={`0 0 ${String(size.width)} ${String(size.height)}`}
        role="img"
        aria-label={label}
        {...drawingScale(view)}
      >
        <FloorPatterns prefix={prefix} />
        <g transform={viewTransform(view)}>
          {zoom !== undefined && <Ground building={building} view={view} />}
          <PlanLayers elements={elements} building={building} prefix={prefix} />
        </g>
        {marks && <Marks elements={elements} view={view} />}
      </svg>
    </div>
  );
}
interface GroundProps {
  building: Building | undefined;
  view: PlanView;
}
/** What the canvas shows under the house. */
function Ground({ building, view }: GroundProps): ReactElement {
  const { grid } = usePlanParts();
  return (
    <>
      {building && <SiteDrawing building={building} />}
      {grid && <PlanGrid {...gridPatch(view)} />}
    </>
  );
}
interface MarksProps {
  elements: Element[];
  view: PlanView;
}
function Marks(props: MarksProps): ReactElement {
  const { showLabels } = usePreferences();
  return (
    <g className="plan-annotations">
      <PlanDimensions {...props} />
      {showLabels && <PlanRoomLabels {...props} />}
    </g>
  );
}
function useLabel(file: ProjectFile | undefined): string {
  const { projectName } = usePreferences();
  const level = useLevelName();
  return file ? `${file.name} ground floor preview` : `${projectName}, ${level}`;
}
