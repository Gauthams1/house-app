import type { CSSProperties, ReactElement } from 'react';
import type { PanelRegistration } from '../contracts/panels';
import { usePanelController } from '../state/PanelContext';
import { isOverlay, maximumWidth, panelVisible } from '../layout/panel-metrics';
import { PanelHeader } from './PanelHeader';
import { PanelSplitter } from '../layout/PanelSplitter';
interface Props {
  panel: PanelRegistration;
  panels: PanelRegistration[];
  width: number;
}
export function ToolWindow({ panel, panels, width }: Props): ReactElement {
  const { layout, focused, activeSide } = usePanelController();
  const side = layout.placement[panel.id] ?? panel.side;
  const overlay = isOverlay(layout, side, width);
  const style = {
    '--panel-width': `${String(Math.min(layout.widths[side], maximumWidth(layout, side, width)))}px`,
  } as CSSProperties;
  return (
    <aside
      id={'house-panel-' + panel.id}
      hidden={
        focused ||
        layout[side] !== panel.id ||
        !panelVisible(layout, side, width, activeSide)
      }
      className={'house-tool-window ' + side + (overlay ? ' overlay' : '')}
      style={style}
      aria-labelledby={'house-panel-title-' + panel.id}
    >
      <PanelHeader panel={panel} side={side} overlay={overlay} panels={panels} />
      <div className="house-panel-body">{panel.content}</div>
      <PanelSplitter panel={panel} side={side} width={width} />
    </aside>
  );
}
