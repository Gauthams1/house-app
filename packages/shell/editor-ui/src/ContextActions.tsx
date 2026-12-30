import { useRef } from 'react';
import type { ReactElement } from 'react';
import {
  ContextMenuContent,
  ContextMenuGroup,
  ContextMenuItem,
  ContextMenuLabel,
  ContextMenuSeparator,
  ContextMenuShortcut,
  Icon,
} from '@house/ui';
import { useEditorDispatch, useWorkspace } from '@house/editor-react';
import { elementDeleted } from '@house/editor-state';
import type { Element } from '@house/editor-state';
import { usePanelController } from '@house/panel-system';
import { canTurn } from '@house/plan-view';
interface Props {
  element: Element;
  turn: (e: Element) => void;
}
/** Ids longer than this say nothing to a person. */
const SHORT_ID = 10;
export function ContextActions({ element, turn }: Props): ReactElement {
  const { id, name } = element;
  // Focus returns to the drawing, except when the menu sends it to the Selection panel.
  const isLeaving = useRef(false);
  const edit = useEditProperties();
  return (
    <ContextMenuContent
      aria-label={`${id} actions`}
      finalFocus={(): boolean => {
        const returns = !isLeaving.current;
        isLeaving.current = false;
        return returns;
      }}
    >
      <ContextMenuGroup>
        <ContextMenuLabel className="element-menu-name">
          {id.length < SHORT_ID ? `${id} · ${name}` : name}
        </ContextMenuLabel>
        <ContextMenuItem
          onClick={(): void => {
            isLeaving.current = true;
            edit();
          }}
        >
          <Icon name="edit" />
          {useWorkspace().readOnly ? 'Show properties' : 'Edit properties'}
        </ContextMenuItem>
        <Changes element={element} turn={turn} />
      </ContextMenuGroup>
      <ContextMenuSeparator />
      <ContextMenuItem>
        <Icon name="close" />
        Close
        <ContextMenuShortcut>Esc</ContextMenuShortcut>
      </ContextMenuItem>
    </ContextMenuContent>
  );
}
function Changes({ element, turn }: Props): ReactElement {
  const { readOnly } = useWorkspace();
  const dispatch = useEditorDispatch();
  const { id } = element;
  return (
    <>
      {canTurn(element) && (
        <ContextMenuItem
          disabled={readOnly}
          onClick={(): void => {
            turn(element);
          }}
        >
          <Icon name="rotate" />
          Rotate 90°
          <ContextMenuShortcut>R</ContextMenuShortcut>
        </ContextMenuItem>
      )}
      <ContextMenuItem
        variant="destructive"
        disabled={readOnly}
        onClick={(): void => {
          dispatch(elementDeleted(id));
        }}
      >
        <Icon name="delete" />
        {id.length < SHORT_ID ? `Delete ${id}` : 'Delete'}
      </ContextMenuItem>
    </>
  );
}
/** Opens the Selection panel and goes to the name in it. */
function useEditProperties(): () => void {
  const { dispatch } = usePanelController();
  return (): void => {
    dispatch({ type: 'open', id: 'properties' });
    requestAnimationFrame(() => {
      document.getElementById('instance-name')?.focus();
    });
  };
}
