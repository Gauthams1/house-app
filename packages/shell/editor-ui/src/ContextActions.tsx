import {
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuLabel,
  ContextMenuGroup,
  ContextMenuSeparator,
} from '@house/ui';
import { usePanelController } from '@house/panel-system';
import type { ReactElement } from 'react';
import { elementDeleted } from '@house/editor-state';
import type { Element } from '@house/editor-state';
import { useWorkspace, useEditorDispatch } from '@house/editor-react';
interface Props {
  element: Element;
  close: () => void;
}
export function ContextActions({ element, close }: Props): ReactElement {
  const { dispatch: panelCommand } = usePanelController();
  const readOnly = useWorkspace().readOnly;
  const dispatch = useEditorDispatch();
  return (
    <ContextMenuContent aria-label={`${element.id} actions`} finalFocus={false}>
      <ContextMenuGroup>
        <ContextMenuLabel>
          {element.id} · {element.name}
        </ContextMenuLabel>
        <ContextMenuItem
          onClick={(): void => {
            panelCommand({ type: 'open', id: 'properties' });
            requestAnimationFrame(() =>
              document.getElementById('instance-name')?.focus(),
            );
            close();
          }}
        >
          Change properties
        </ContextMenuItem>
        <ContextMenuItem
          variant="destructive"
          disabled={readOnly}
          onClick={(): void => {
            dispatch(elementDeleted(element.id));
            close();
          }}
        >
          Delete {element.id}
        </ContextMenuItem>
      </ContextMenuGroup>
      <ContextMenuSeparator />
      <ContextMenuItem onClick={close}>Close</ContextMenuItem>
    </ContextMenuContent>
  );
}
