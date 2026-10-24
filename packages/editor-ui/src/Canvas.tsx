import { CanvasFrame } from './CanvasFrame';
import { useLevelName } from '@house/editor-react';
import { usePlanDrag } from './usePlanDrag';
import { usePlanFrame } from './usePlanFrame';
import { CanvasOverlay } from './CanvasOverlay';
import { useSelector } from 'react-redux';
import type { RootState } from '@house/editor-state';
import { useCanvasZoom } from './useCanvasZoom';
import { usePlanPanWheel } from './usePlanPanWheel';
import { useRef, useState } from 'react';
import type { ReactElement } from 'react';
import { useVisibleWorkspace } from '@house/editor-react';
import { PlanDrawing } from './PlanDrawing';
import { PlanCanvasControls } from './PlanCanvasControls';
interface Props {
  selected: string;
  select: (id: string) => void;
}
export function Canvas({ selected, select }: Props): ReactElement {
  const drag = usePlanDrag(select);
  const grid = useSelector((state: RootState): boolean => state.ui.showGrid);
  const state = useVisibleWorkspace();
  const [menu, setMenu] = useState(false);
  const [zoom, setZoom] = useCanvasZoom();
  const camera = usePlanFrame(state);
  const surface = useRef<HTMLDivElement>(null);
  const panWheel = usePlanPanWheel(surface, zoom, setZoom, camera.panBy);
  function openMenu(id: string): void {
    select(id);
    setMenu(true);
  }
  return (
    <CanvasFrame
      grid={grid}
      title={`${useLevelName()} canvas`}
      open={menu}
      change={setMenu}
    >
      <div
        className="plan-surface"
        ref={surface}
        onPointerDown={panWheel.down}
        onPointerMove={panWheel.move}
        onPointerUp={panWheel.up}
        onPointerCancel={panWheel.up}
      >
        <PlanDrawing
          elements={drag.preview ?? state.elements}
          selected={selected}
          select={select}
          menu={openMenu}
          zoom={zoom}
          pan={camera.pan}
          drag={drag}
          frame={camera.frame}
        />
        <small className="drag-status" role="status">
          {drag.message}
        </small>
      </div>
      <div className="plan-control-band" aria-label="Drawing actions">
        <CanvasOverlay selected={selected} menu={menu} setMenu={setMenu} />
        <PlanCanvasControls camera={camera} zoom={zoom} setZoom={setZoom} />
      </div>
    </CanvasFrame>
  );
}
