import { useCallback } from 'react';
import { changeAppSession, useEditorDispatch } from '@house/editor-react';
import { activeLevelChanged } from '@house/editor-state';
/** Goes to a floor. Nothing on the last one stays selected; plan or 3D stays as it is. */
export function useShowFloor(): (floor: string) => void {
  const dispatch = useEditorDispatch();
  return useCallback(
    (floor): void => {
      dispatch(activeLevelChanged(floor));
      changeAppSession({ selected: '' });
    },
    [dispatch],
  );
}
