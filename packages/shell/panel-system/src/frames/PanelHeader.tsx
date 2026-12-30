import type { ReactElement } from 'react';
import { IconButton } from '@house/ui';
import type { PanelDefinition, PanelSide } from '../contracts/panels';
import { usePanelController } from '../state/PanelContext';
import { PanelMenu } from './PanelMenu';
import { focusRail } from '../accessibility/focus';
interface Props {
  panel: PanelDefinition;
  side: PanelSide;
  overlay: boolean;
  panels: PanelDefinition[];
}
export function PanelHeader({ panel, side, overlay, panels }: Props): ReactElement {
  const { layout, dispatch } = usePanelController();
  return (
    <header className="house-panel-header">
      <strong id={'house-panel-title-' + panel.id}>{panel.title}</strong>
      <small>{overlay ? 'Overlay' : 'Pinned'}</small>
      <IconButton
        icon="dock"
        label={(layout.pinned[side] ? 'Unpin ' : 'Pin ') + panel.title}
        aria-pressed={layout.pinned[side]}
        onClick={(): void => {
          dispatch({ type: 'pin', side });
        }}
      />
      <PanelMenu panel={panel} side={side} panels={panels} />
      <IconButton
        icon="close"
        label={'Hide ' + panel.title}
        onClick={(): void => {
          dispatch({ type: 'hide', side });
          focusRail(panel.id);
        }}
      />
    </header>
  );
}
