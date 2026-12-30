import type { ReactElement, ReactNode } from 'react';
import { Tray, usePanelController } from '@house/panel-system';
import type { PanelDefinition, TrayTop } from '@house/panel-system';
interface Props {
  panels: PanelDefinition[];
  /** Stands above the tabs of the left tray. */
  top: TrayTop;
  /** Another page is on screen. */
  hidden: boolean;
  /** The drawing with its strip, and what lies over it. */
  children: ReactNode;
}
/** Two trays with the drawing between them. In full canvas only the drawing is left. */
export function Workbench({ panels, top, hidden, children }: Props): ReactElement {
  const { focused } = usePanelController();
  return (
    <div className="workbench" data-full={focused}>
      <Tray side="left" panels={panels} top={top} />
      <main
        className="drawing-stage"
        // Every page has one main part under this id. This page stays in the document.
        id={hidden ? undefined : 'main-content'}
        tabIndex={-1}
        aria-label="Drawing"
      >
        {children}
      </main>
      <Tray side="right" panels={panels} />
    </div>
  );
}
