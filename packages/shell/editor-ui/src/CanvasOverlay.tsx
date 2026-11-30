import type { ReactElement } from 'react';
import { selectedElement, useVisibleWorkspace } from '@house/editor-react';
import { SelectionTools } from './SelectionTools';
import { ContextActions } from './ContextActions';
interface Props {
  selected: string;
  menu: boolean;
  setMenu: (open: boolean) => void;
}
export function CanvasOverlay({ selected, menu, setMenu }: Props): ReactElement | null {
  const element = selectedElement(useVisibleWorkspace().elements, selected);
  if (!element) return null;
  return (
    <>
      <SelectionTools
        element={element}
        openMenu={(): void => {
          setMenu(true);
        }}
      />
      {menu && (
        <ContextActions
          element={element}
          close={(): void => {
            setMenu(false);
          }}
        />
      )}
    </>
  );
}
