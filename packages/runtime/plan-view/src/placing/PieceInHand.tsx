import { useId, useMemo } from 'react';
import type { ReactElement } from 'react';
import { worldPoint } from '@house/project-model';
import { thicknessAt, wallRuns } from '../geometry/wall-runs';
import { drawingScale } from '../PlanDrawing';
import { viewTransform } from '../plan-camera';
import { useCoveredNames } from './covered-names';
import { coverOf, onScreen } from './hand-view';
import type { Scene, Shown } from './hold';
import { GuideLines, PieceGhost } from './PieceGhost';
import { PieceLabel } from './PieceLabel';
import { usePieceInHand } from './usePieceInHand';
import type { PlacingProps } from './usePieceInHand';
const HELP =
  'Arrow keys move it by 0.10 m, with Shift by 1 m. R turns it. Enter sets it down. Escape puts it away.';
/** Lies over the plan and takes the pointer until the piece is set down or put away. */
export function PieceInHand(props: PlacingProps): ReactElement {
  const { root, scene, hold, shown, pointer, keys } = usePieceInHand(props);
  const seen = hold.away ? undefined : shown.element;
  const box = useMemo(
    () => seen && onScreen(scene.view, coverOf(seen)),
    [seen, scene.view],
  );
  useCoveredNames(root, box, scene);
  const help = useId();
  return (
    <div role="application" aria-label="Set down on the drawing">
      <button
        ref={root}
        type="button"
        className="placing"
        aria-label={`${shown.element?.name ?? 'Piece'} in hand`}
        aria-describedby={help}
        {...pointer}
        onKeyDown={keys}
        onContextMenu={(e): void => {
          e.preventDefault();
          e.stopPropagation();
        }}
      >
        {seen && box && (
          <Drawing scene={scene} shown={shown}>
            <PieceLabel element={seen} box={box} length={scene.length} />
          </Drawing>
        )}
      </button>
      <p id={help} className="sr-only">
        {HELP}
      </p>
    </div>
  );
}
interface DrawingProps {
  scene: Scene;
  shown: Shown;
  children: ReactElement;
}
function Drawing({ scene, shown, children }: DrawingProps): ReactElement {
  const { view, floor } = scene;
  const { width, height } = view.size;
  const { elements, building } = floor;
  const { element, guides, problem } = shown;
  const isWindow = element?.kind === 'window';
  const runs = useMemo(() => (isWindow ? wallRuns(elements) : []), [isWindow, elements]);
  return (
    <svg
      className="plan placing-plan"
      viewBox={`0 0 ${String(width)} ${String(height)}`}
      aria-hidden="true"
      data-refused={problem ? '' : undefined}
      {...drawingScale(view)}
    >
      <g transform={viewTransform(view)}>
        {element && (
          <PieceGhost
            element={element}
            building={building}
            thickness={thicknessAt(
              runs,
              worldPoint(element, { x: 0, y: element.width / 2 }),
            )}
          />
        )}
        <GuideLines guides={guides} />
      </g>
      {children}
    </svg>
  );
}
