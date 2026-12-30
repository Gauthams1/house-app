import type { ReactElement } from 'react';
import { useEditorDispatch, usePlanParts, usePreferences } from '@house/editor-react';
import { dimensionsChanged, preferencesChanged } from '@house/editor-state';
import { ZOOM } from '@house/plan-view';
import type { PlanCamera } from '@house/plan-view';
import { Button, IconButton } from '@house/ui';
import { StripButton } from '@house/workspace-shell';
interface Props {
  camera: PlanCamera;
}
/** How the plan is shown: zoom, what fits the view, and what is written on it. */
export function PlanControls({ camera }: Props): ReactElement {
  return (
    <>
      <Zoom camera={camera} />
      <StripButton
        icon="fit"
        label="Fit house"
        title="Fit house (F)"
        onClick={camera.fit}
      />
      {camera.hasPlot && (
        <StripButton icon="fit-plot" label="Fit plot" onClick={camera.fitPlot} />
      )}
      <TextSwitches />
    </>
  );
}
function Zoom({ camera }: Props): ReactElement {
  const { zoom, zoomBy, reset } = camera;
  const percent = `${String(Math.round(zoom * 100))}%`;
  return (
    <>
      <IconButton
        icon="zoom-out"
        label="Zoom out"
        title="Zoom out (−)"
        disabled={zoom <= ZOOM.min}
        onClick={(): void => {
          zoomBy(1 / ZOOM.step);
        }}
      />
      <Button
        type="button"
        variant="ghost"
        className="zoom-percent"
        aria-label={`${percent}, back to 100%`}
        title="Back to 100%"
        onClick={reset}
      >
        {percent}
      </Button>
      <IconButton
        icon="zoom-in"
        label="Zoom in"
        title="Zoom in (+)"
        disabled={zoom >= ZOOM.max}
        onClick={(): void => {
          zoomBy(ZOOM.step);
        }}
      />
    </>
  );
}
/** Names and dimensions on the plan. Names are the choice from Settings; both stay on this device. */
function TextSwitches(): ReactElement {
  const { names, dimensions } = usePlanParts();
  const preferences = usePreferences();
  const dispatch = useEditorDispatch();
  return (
    <>
      <StripButton
        icon="names"
        label="Names"
        title="Show room names"
        aria-pressed={names}
        onClick={(): void => {
          dispatch(preferencesChanged({ ...preferences, showLabels: !names }));
        }}
      />
      <StripButton
        icon="dimensions"
        label="Dimensions"
        title="Show dimensions"
        aria-pressed={dimensions}
        onClick={(): void => {
          dispatch(dimensionsChanged(!dimensions));
        }}
      />
    </>
  );
}
