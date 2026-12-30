import { memo, useMemo } from 'react';
import type { ReactElement } from 'react';
import type { Element, Preferences } from '@house/editor-state';
import { worldPoint } from '@house/project-model';
import type { Building } from '@house/project-model';
import { thicknessAt, wallRuns } from './geometry/wall-runs';
import { elementLabel } from './keyboard/element-label';
import { PlanElement } from './PlanElement';
import { PlanWalls } from './PlanWalls';
import { planLayers } from './shapes/plan-layer';
import { GroundShadows, HouseShadows } from './shapes/PlanShadows';
interface Props {
  elements: Element[];
  building: Building | undefined;
  selected?: string;
  /** How measures are written in the names of the elements. Without it, they have none. */
  format?: Preferences | undefined;
  prefix?: string;
}
/** The house itself, in model units. Panning and zooming never render this again. */
export const PlanLayers = memo(function PlanLayers({
  elements,
  building,
  selected = '',
  format,
  prefix = '',
}: Props): ReactElement {
  const runs = useMemo(() => wallRuns(elements), [elements]);
  const layers = useMemo(() => planLayers(elements), [elements]);
  const draw = (e: Element): ReactElement => (
    <PlanElement
      key={e.id}
      element={e}
      building={building}
      prefix={prefix}
      selected={e.id === selected}
      label={format && elementLabel(e, format)}
      thickness={
        e.kind === 'window'
          ? thicknessAt(runs, worldPoint(e, { x: 0, y: e.width / 2 }))
          : undefined
      }
    />
  );
  return (
    <>
      {layers.ground.map(draw)}
      <GroundShadows plants={layers.planting} />
      {[layers.planting, layers.floor, layers.circulation].flat().map(draw)}
      <HouseShadows runs={runs} objects={layers.object} structure={layers.structure} />
      {[layers.object, layers.overhead].flat().map(draw)}
      <PlanWalls runs={runs} />
      {[layers.opening, layers.structure].flat().map(draw)}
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
