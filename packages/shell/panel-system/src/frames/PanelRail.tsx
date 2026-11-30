import type { ReactElement } from 'react';
import { Icon, IconButton, Button } from '@house/ui';
import type { PanelRegistration, PanelSide } from '../contracts/panels';
import { usePanelController } from '../state/PanelContext';
import { panelVisible } from '../layout/panel-metrics';
import { focusRail } from '../accessibility/focus';
interface Props {
  side: PanelSide;
  width: number;
  panels: PanelRegistration[];
  openSettings: () => void;
}
export function PanelRail({ side, panels, width, openSettings }: Props): ReactElement {
  const { layout, dispatch, focused, activeSide } = usePanelController();
  return (
    <nav className={'house-rail ' + side} aria-label={side + ' tool windows'}>
      {panels
        .filter((p) => layout.placement[p.id] === side)
        .map((p) => (
          <Button
            type="button"
            key={p.id}
            id={'house-rail-' + p.id}
            title={p.title}
            aria-label={p.title + ' tool window'}
            aria-expanded={
              !focused &&
              layout[side] === p.id &&
              panelVisible(layout, side, width, activeSide)
            }
            aria-controls={'house-panel-' + p.id}
            onClick={(): void => {
              dispatch({
                type:
                  !focused && panelVisible(layout, side, width, activeSide)
                    ? 'toggle'
                    : 'open',
                id: p.id,
              });
              focusRail(p.id);
            }}
          >
            <Icon name={p.icon} />
            <span>{p.title}</span>
          </Button>
        ))}
      {side === 'left' && (
        <IconButton
          className="house-settings-entry"
          icon="settings"
          label="Workspace settings"
          onClick={openSettings}
        />
      )}
    </nav>
  );
}
