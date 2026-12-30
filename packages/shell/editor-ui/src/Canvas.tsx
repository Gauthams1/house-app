import { CanvasFrame } from './CanvasFrame';
import { useLevelName } from '@house/editor-react';
import { CanvasOverlay } from './CanvasOverlay';
import { useSelector } from 'react-redux';
import type { RootState } from '@house/editor-state';
import { useRef, useState } from 'react';
import type { ReactElement } from 'react';
import { useVisibleWorkspace } from '@house/editor-react';
import {
  PlanCanvasControls,
  PlanDrawing,
  usePlanCamera,
  usePlanDrag,
  usePlanPanWheel,
} from '@house/plan-view';
interface Props {
  selected: string;
  select: (id: string) => void;
}
export function Canvas({ selected, select }: Props): ReactElement {
  const drag = usePlanDrag(select);
  const grid = useSelector((state: RootState): boolean => state.ui.showGrid);
  const state = useVisibleWorkspace();
  const [menu, setMenu] = useState(false);
  const surface = useRef<HTMLDivElement>(null);
  const camera = usePlanCamera(surface, state);
  const panWheel = usePlanPanWheel(surface, camera);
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
          view={camera}
          drag={drag}
        />
        <small className="drag-status" role="status">
          {drag.message}
        </small>
      </div>
      <div className="plan-control-band" aria-label="Drawing actions">
        <CanvasOverlay selected={selected} menu={menu} setMenu={setMenu} />
        <PlanCanvasControls camera={camera} />
      </div>
    </CanvasFrame>
  );
}
