import type { ReactElement } from 'react';
import type { Element } from '@house/editor-state';
import type { Building } from '@house/project-model';
import { castShadow, cornersOf, plantShadow, postShadow } from '../geometry/shadow';
import { PlanElement } from '../PlanElement';
import { planLayers } from '../shapes/plan-layer';
import { blockFaces } from './blocks';
import { plateCorners } from './house-scene';
import type { HouseScene } from './house-scene';
import { flatAt, GROUND } from './projection';
import { onPlot } from './storeys';
interface Props {
  scene: HouseScene;
  elements: Element[];
  building: Building;
  prefix: string;
}
/** The plot as a plate on the table, with its lawns and paths and the shadow of the house. */
export function SiteModel({ scene, elements, building, prefix }: Props): ReactElement {
  const outside = elements.filter((e) => (e.levelId ?? 'G') === 'G');
  const layers = planLayers(outside);
  const flat = [...layers.ground, ...layers.circulation].filter(onPlot);
  const shadows = [
    ...layers.planting.map(plantShadow),
    ...layers.structure.filter(onPlot).map(postShadow),
    ...layers.floor.map((e) => castShadow(cornersOf(e), scene.highest)),
  ];
  const plate = blockFaces({
    outline: plateCorners(scene.plate),
    bottom: scene.lowest,
    top: GROUND,
    stuff: 'plot',
  });
  return (
    <>
      {plate.map((f) => (
        <path key={f.className} className={f.className} d={f.d} />
      ))}
      <g transform={flatAt(GROUND)}>
        {flat.map((e) => (
          <PlanElement key={e.id} element={e} building={building} prefix={prefix} />
        ))}
        <path className="shade" d={shadows.join('')} />
      </g>
    </>
  );
}
