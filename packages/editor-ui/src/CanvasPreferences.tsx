import { Checkbox } from '@house/ui';
import type { ReactElement } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { gridChanged } from '@house/editor-state';
import type { RootState, AppDispatch } from '@house/editor-state';
export function CanvasPreferences(): ReactElement {
  const grid = useSelector((state: RootState): boolean => state.ui.showGrid);
  const dispatch = useDispatch<AppDispatch>();
  return (
    <div className="settings-control">
      <label>
        <Checkbox
          checked={grid}
          onCheckedChange={(event): void => {
            dispatch(gridChanged(event));
          }}
        />{' '}
        Show canvas grid
      </label>
      <small>Changes the drawing background immediately.</small>
    </div>
  );
}
