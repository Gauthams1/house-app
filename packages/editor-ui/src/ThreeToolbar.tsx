import { Button } from '@house/ui';
import type { ReactElement } from 'react';
interface Props {
  mode: 'move' | 'orbit';
  setMode: (mode: 'move' | 'orbit') => void;
  fit: () => void;
}
export function ThreeToolbar({ mode, setMode, fit }: Props): ReactElement {
  return (
    <div className="three-toolbar">
      <Button
        type="button"
        aria-pressed={mode === 'move'}
        onClick={(): void => {
          setMode('move');
        }}
      >
        Move objects
      </Button>
      <Button
        type="button"
        aria-pressed={mode === 'orbit'}
        onClick={(): void => {
          setMode('orbit');
        }}
      >
        Orbit camera
      </Button>
      <Button type="button" onClick={fit}>
        Fit 3D
      </Button>
    </div>
  );
}
