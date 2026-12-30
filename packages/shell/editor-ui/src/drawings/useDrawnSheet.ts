import { use, useDeferredValue, useMemo } from 'react';
import { usePreferences, useWorkspace } from '@house/editor-react';
import { loadSheets } from '@house/plan-view';
import type { DrawnSheet, SheetRequest } from '@house/plan-view';
/** The open floor on its sheet, just as it is exported. Use it inside a `Suspense`. */
export function useDrawnSheet(): DrawnSheet {
  const { drawSheet } = use(loadSheets());
  const { elements, building, activeLevel: level } = useWorkspace();
  const preferences = usePreferences();
  const wanted = useMemo((): SheetRequest => {
    const file = {
      version: 1 as const,
      name: preferences.projectName,
      elements,
      building,
    };
    return { file, level, preferences };
  }, [elements, building, level, preferences]);
  // A field that is typed in answers first; the sheet follows when there is time.
  const request = useDeferredValue(wanted);
  return useMemo(() => drawSheet(request), [drawSheet, request]);
}
