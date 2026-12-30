import { memo, useMemo } from 'react';
import type { ReactElement } from 'react';
import type { Element } from '@house/editor-state';
import { worldPoint } from '@house/project-model';
import type { Building } from '@house/project-model';
import { thicknessAt, wallRuns } from './geometry/wall-runs';
import { PlanElement } from './PlanElement';
import { PlanWalls } from './PlanWalls';
import { planStack } from './shapes/plan-layer';
interface Props {
  elements: Element[];
  building: Building | undefined;
  selected?: string;
  interactive?: boolean;
  prefix?: string;
}
/** The house itself, in model units. Panning and zooming never render this again. */
export const PlanLayers = memo(function PlanLayers({
  elements,
  building,
  selected = '',
  interactive = false,
  prefix = '',
}: Props): ReactElement {
  const runs = useMemo(() => wallRuns(elements), [elements]);
  const { belowWalls, aboveWalls } = useMemo(() => planStack(elements), [elements]);
  const draw = (e: Element): ReactElement => (
    <PlanElement
      key={e.id}
      element={e}
      building={building}
      prefix={prefix}
      selected={e.id === selected}
      interactive={interactive}
      thickness={
        e.kind === 'window'
          ? thicknessAt(runs, worldPoint(e, { x: 0, y: e.width / 2 }))
          : undefined
      }
    />
  );
  return (
    <>
      {belowWalls.map(draw)}
      <PlanWalls runs={runs} />
      {aboveWalls.map(draw)}
      <SelectedOutline element={elements.find((e) => e.id === selected)} />
    </>
  );
});
/** Floors and stairs lie under the walls, so their selection line is repeated on top. */
function SelectedOutline({
  element: e,
}: {
  element: Element | undefined;
}): ReactElement | null {
  if (!e || !['room', 'stair', 'ramp', 'void'].includes(e.kind)) return null;
  return (
    <rect
      className="selected-outline"
      width={e.width * 50}
      height={e.depth * 50}
      transform={`translate(${String(e.x * 50)} ${String(e.y * 50)}) rotate(${String(e.rotation)})`}
    />
  );
}
