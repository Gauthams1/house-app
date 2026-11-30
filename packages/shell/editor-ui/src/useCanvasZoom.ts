import { useState } from 'react';
import { usePreferences } from '@house/editor-react';
export function useCanvasZoom(): [number, (zoom: number) => void] {
  const base = usePreferences().zoom;
  const [local, setLocal] = useState({ base, value: base });
  return [
    local.base === base ? local.value : base,
    (value): void => {
      setLocal({ base, value });
    },
  ];
}
