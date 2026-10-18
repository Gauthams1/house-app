import { useRef } from 'react';
import type { ReactElement, PointerEvent } from 'react';
import type { PanelDefinition, PanelSide } from '../contracts/panels';
import { usePanelController } from '../state/PanelContext';
import { maximumWidth } from './panel-metrics';
import { resizedWidth } from './resize-keys';
interface Props {
  panel: PanelDefinition;
  side: PanelSide;
  width: number;
}
export function PanelSplitter({ panel, side, width }: Props): ReactElement {
  const { layout, dispatch } = usePanelController();
  const drag = useRef<{ x: number; width: number } | null>(null);
  const maximum = maximumWidth(layout, side, width);
  function resize(value: number): void {
    dispatch({ type: 'resize', side, width: Math.min(maximum, value) });
  }
  function move(e: PointerEvent<HTMLInputElement>): void {
    if (drag.current)
      resize(
        drag.current.width + (e.clientX - drag.current.x) * (side === 'left' ? 1 : -1),
      );
  }
  return (
    <input
      type="range"
      min={220}
      max={maximum}
      value={Math.min(maximum, layout.widths[side])}
      onChange={(e): void => {
        resize(Number(e.target.value));
      }}
      className="house-panel-splitter"
      aria-label={'Resize ' + panel.title}
      aria-controls={'house-panel-' + panel.id}
      aria-valuenow={Math.min(maximum, layout.widths[side])}
      onPointerDown={(e): void => {
        drag.current = { x: e.clientX, width: layout.widths[side] };
        e.currentTarget.setPointerCapture(e.pointerId);
        e.preventDefault();
      }}
      onPointerMove={move}
      onPointerUp={(): void => {
        drag.current = null;
      }}
      onPointerCancel={(): void => {
        drag.current = null;
      }}
      onKeyDown={(e): void => {
        const next = resizedWidth(e.key, side, layout.widths[side], e.shiftKey);
        if (next !== null) {
          e.preventDefault();
          resize(next);
        }
        if (e.key === 'Enter') dispatch({ type: 'hide', side });
      }}
    />
  );
}
