import type { ReactElement } from 'react';
import {
  IconButton,
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
} from '@house/ui';
import { usePanelController } from '../state/PanelContext';
import { defaultLayout } from '../state/default-layout';
import { focusRail } from '../accessibility/focus';
import type { PanelDefinition, PanelSide } from '../contracts/panels';
interface Props {
  panel: PanelDefinition;
  side: PanelSide;
  panels: PanelDefinition[];
}
export function PanelMenu({ panel, side, panels }: Props): ReactElement {
  const { dispatch } = usePanelController();
  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={<IconButton icon="more" label={panel.title + ' panel actions'} />}
      />
      <DropdownMenuContent
        finalFocus={(): void => {
          focusRail(panel.id);
        }}
      >
        <DropdownMenuItem
          onClick={(): void => {
            dispatch({
              type: 'move',
              id: panel.id,
              side: side === 'left' ? 'right' : 'left',
            });
          }}
        >
          Move {side === 'left' ? 'right' : 'left'}
        </DropdownMenuItem>
        <DropdownMenuItem
          onClick={(): void => {
            dispatch({ type: 'hide', side });
          }}
        >
          Hide panel
        </DropdownMenuItem>
        <DropdownMenuItem
          onClick={(): void => {
            dispatch({ type: 'reset', layout: defaultLayout(panels) });
          }}
        >
          Reset panel layout
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
