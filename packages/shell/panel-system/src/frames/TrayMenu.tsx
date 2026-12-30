import { useRef } from 'react';
import type { ReactElement } from 'react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
  Icon,
  IconButton,
} from '@house/ui';
import type { IconName } from '@house/ui';
import type { PanelAction, PanelDefinition, PanelSide } from '../contracts/panels';
import { menuId, railId, tabId } from '../accessibility/focus';
import { usePanelController } from '../state/PanelContext';
interface Choice {
  icon: IconName;
  label: string;
  action: PanelAction;
  /** Where the focus goes; back to the menu button when it is left out. */
  focus?: string;
  disabled?: boolean;
}
export function TrayMenu({
  side,
  panels,
}: {
  side: PanelSide;
  panels: PanelDefinition[];
}): ReactElement {
  const { dispatch } = usePanelController();
  const focus = useRef<string>(undefined);
  const choices = useChoices(side, panels);
  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={<IconButton id={menuId(side)} icon="more" label="Tray options" />}
      />
      <DropdownMenuContent
        align="end"
        finalFocus={(): HTMLElement | boolean => {
          const target = document.getElementById(focus.current ?? '');
          focus.current = undefined;
          return target ?? true;
        }}
      >
        {choices.map((choice) => (
          <DropdownMenuItem
            key={choice.label}
            disabled={choice.disabled ?? false}
            onClick={(): void => {
              focus.current = choice.focus;
              dispatch(choice.action);
            }}
          >
            <Icon name={choice.icon} />
            {choice.label}
          </DropdownMenuItem>
        ))}
        <DropdownMenuSeparator />
        <DropdownMenuItem
          onClick={(): void => {
            dispatch({ type: 'reset' });
          }}
        >
          <Icon name="refresh" />
          Reset trays
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
function useChoices(side: PanelSide, panels: PanelDefinition[]): Choice[] {
  const { layout, narrow } = usePanelController();
  const { active, mode } = layout[side];
  const to = side === 'left' ? 'right' : 'left';
  const title = panels.find((p) => p.id === active)?.title ?? '';
  const place: Choice =
    mode === 'float'
      ? { icon: 'dock', label: 'Dock beside the drawing', action: { type: 'dock', side } }
      : {
          icon: 'float',
          label: 'Float over the drawing',
          action: { type: 'float', side },
        };
  return [
    {
      icon: `tray-${to}`,
      label: `Move ${title} to the ${to}`,
      action: { type: 'move', id: active, side: to },
      focus: tabId(active),
      disabled: panels.length < 2,
    },
    // In a narrow window the tray that is open always stands beside the drawing.
    ...(narrow ? [] : [place]),
    {
      icon: 'hide',
      label: 'Hide tray',
      action: { type: 'hide', side },
      focus: railId(active),
    },
  ];
}
