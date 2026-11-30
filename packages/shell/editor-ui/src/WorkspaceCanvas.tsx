import type { ReactElement } from 'react';
import { lazy, Suspense } from 'react';
import { Canvas } from './Canvas';
const ThreeCanvas = lazy(async () => ({
  default: (await import('./ThreeCanvas')).ThreeCanvas,
}));
interface Props {
  selected: string;
  select: (id: string) => void;
  hidden: boolean;
  view: 'plan' | '3d';
}
export function WorkspaceCanvas(props: Props): ReactElement {
  return (
    <div className="canvas-column">
      {props.view === 'plan' ? (
        <Canvas selected={props.selected} select={props.select} />
      ) : (
        !props.hidden && (
          <Suspense fallback={<p role="status">Loading 3D workspace…</p>}>
            <ThreeCanvas selected={props.selected} select={props.select} />
          </Suspense>
        )
      )}
    </div>
  );
}
