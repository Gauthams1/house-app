import { Button } from '@house/ui';
import type { ReactElement } from 'react';
import { elementChanged } from '@house/editor-state';
import type { Element } from '@house/editor-state';
import { useWorkspace, useEditorDispatch } from '@house/editor-react';
interface Props {
  element: Element;
  openMenu: () => void;
}
export function SelectionTools({ element, openMenu }: Props): ReactElement {
  const readOnly = useWorkspace().readOnly;
  const dispatch = useEditorDispatch();
  return (
    <div className="selection-tools">
      <strong>{element.id}</strong>
      <span>{element.name}</span>
      {element.kind === 'furniture' && (
        <Button
          type="button"
          disabled={readOnly}
          onClick={(): void => {
            dispatch(
              elementChanged({ ...element, rotation: (element.rotation + 90) % 360 }),
            );
          }}
        >
          Rotate 90°
        </Button>
      )}
      <Button type="button" onClick={openMenu}>
        More actions
      </Button>
    </div>
  );
}
