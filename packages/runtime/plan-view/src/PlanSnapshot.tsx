import { useId, useRef } from 'react';
import type { ReactElement } from 'react';
import type { ProjectFile } from '@house/project-model';
import { usePreferences, useVisibleWorkspace } from '@house/editor-react';
import { PlanDimensions } from './annotations/PlanDimensions';
import { PlanRoomLabels } from './annotations/PlanRoomLabels';
import { planBounds } from './plan-bounds';
import { viewTransform } from './plan-camera';
import type { PlanView } from './plan-camera';
import { drawingScale } from './PlanDrawing';
import { PlanLayers } from './PlanLayers';
import { savedFloor } from './saved-floor';
import { FloorPatterns } from './shapes/FloorPatterns';
import { useElementSize } from './useElementSize';
interface Props {
  /** A saved project, drawn as its ground floor. Without it, the open floor is drawn. */
  file?: ProjectFile;
}
/** The same drawing without interaction. Saved projects leave out names and sizes. */
export function PlanSnapshot({ file }: Props): ReactElement {
  const state = useVisibleWorkspace();
  const { projectName } = usePreferences();
  const host = useRef<HTMLDivElement>(null);
  const size = useElementSize(host, { width: 400, height: 280 });
  const elements = file ? savedFloor(file) : state.elements;
  const view: PlanView = {
    size,
    frame: planBounds(elements),
    zoom: 1,
    pan: { x: 0, y: 0 },
    inset: file ? 14 : undefined,
  };
  const prefix = useId();
  return (
    <div className="plan-snapshot" ref={host}>
      <svg
        className="plan"
        viewBox={`0 0 ${String(size.width)} ${String(size.height)}`}
        role="img"
        aria-label={`${file?.name ?? projectName} ground floor preview`}
        {...drawingScale(view)}
      >
        <FloorPatterns prefix={prefix} />
        <g transform={viewTransform(view)}>
          <PlanLayers
            elements={elements}
            building={(file ?? state).building}
            prefix={prefix}
          />
        </g>
        {!file && (
          <g className="plan-annotations">
            <PlanDimensions elements={elements} view={view} />
            <PlanRoomLabels elements={elements} view={view} />
          </g>
        )}
      </svg>
    </div>
  );
}
