import type { ReactElement, ReactNode } from 'react';
import { IconButton } from '@house/ui';
import type { PanelDefinition, PanelSide } from '../contracts/panels';
import { focusSoon, menuId, panelId, railId, tabId } from '../accessibility/focus';
import { panelShown } from '../state/tray-layout';
import { usePanelController } from '../state/PanelContext';
interface Props {
  side: PanelSide;
  panels: PanelDefinition[];
  /** What stands above the panels, in short. */
  children?: ReactNode;
}
/** A tray that is put away, as a strip of icons. In a narrow window it stays beside the tray. */
export function TrayRail({ side, panels, children }: Props): ReactElement {
  const { narrow, dispatch } = usePanelController();
  return (
    <div className="tray-rail">
      {children}
      {panels.map((panel) => (
        <RailButton key={panel.id} panel={panel} />
      ))}
      {!narrow && (
        <>
          <hr />
          <IconButton
            icon={`tray-${side}`}
            label="Show tray"
            onClick={(): void => {
              dispatch({ type: 'show', side });
              focusSoon(menuId(side));
            }}
          />
        </>
      )}
    </div>
  );
}
function RailButton({
  panel: { id, title, icon, count },
}: {
  panel: PanelDefinition;
}): ReactElement {
  const { layout, narrow, dispatch } = usePanelController();
  return (
    <span className="rail-panel">
      <IconButton
        id={railId(id)}
        icon={icon}
        label={count ? `${title}, ${String(count)}` : title}
        aria-pressed={panelShown(layout, id, narrow)}
        aria-controls={panelId(id)}
        onClick={(): void => {
          dispatch({ type: 'toggle', id });
          // In a wide window the tray takes the place of this icon.
          if (!narrow) focusSoon(tabId(id));
        }}
      />
      {count ? (
        <span className="tray-count" aria-hidden="true">
          {count}
        </span>
      ) : null}
    </span>
  );
}
