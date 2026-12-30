import { useMemo, useState } from 'react';
import type { ReactElement, ReactNode } from 'react';
import { PanelContext, usePanelLayout } from '@house/panel-system';
import type { PanelDefinition } from '@house/panel-system';
import { GestureSheet } from '../strip/GestureSheet';
import { ShellContext } from './ShellContext';
import type { GestureGroup } from './ShellContext';
interface Props {
  panels: PanelDefinition[];
  /** What the sheet behind the ? button lists. */
  gestures: GestureGroup[];
  children: ReactNode;
}
/** What the bar, the trays and the drawing of one workspace share. It draws no frame itself. */
export function WorkspaceShell({ panels, gestures, children }: Props): ReactElement {
  const controller = usePanelLayout(panels);
  const [sheet, setSheet] = useState(false);
  const shell = useMemo(
    () => ({
      showGestures: (): void => {
        setSheet(true);
      },
    }),
    [],
  );
  return (
    <PanelContext value={controller}>
      <ShellContext value={shell}>
        {children}
        <GestureSheet groups={gestures} open={sheet} change={setSheet} />
      </ShellContext>
    </PanelContext>
  );
}
