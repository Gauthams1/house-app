import type { KeyboardEvent, ReactElement } from 'react';
import type { PanelSide } from '../contracts/panels';
import { clampWidth, trayWidth } from '../layout/tray-metrics';
import { usePanelController } from '../state/PanelContext';
import { useEdgeDrag } from './useEdgeDrag';
/** The edge between a tray and the drawing: drag it, or use the arrow keys on it. */
export function TrayEdge({ side }: { side: PanelSide }): ReactElement {
  const { layout, dispatch, widest } = usePanelController();
  const width = Math.min(layout[side].width, widest);
  const resize = (next: number): void => {
    dispatch({ type: 'resize', side, width: clampWidth(next, widest) });
  };
  const drag = useEdgeDrag({ side, width, widest, resize });
  const press = (event: KeyboardEvent): void => {
    const step = { ArrowLeft: -trayWidth.step, ArrowRight: trayWidth.step }[event.key];
    if (step === undefined) return;
    // The edge goes where the arrow points, on either side.
    event.preventDefault();
    resize(width + (side === 'left' ? step : -step));
  };
  return (
    <input
      type="range"
      className="tray-edge"
      aria-label={`Width of the ${side} tray`}
      min={trayWidth.least}
      max={widest}
      value={width}
      onChange={(event): void => {
        resize(Number(event.target.value));
      }}
      onKeyDown={press}
      onDoubleClick={(): void => {
        resize(trayWidth.usual);
      }}
      {...drag}
    />
  );
}
