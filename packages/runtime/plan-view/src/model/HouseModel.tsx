import { memo, useId, useMemo } from 'react';
import type { CSSProperties, ReactElement } from 'react';
import type { Element } from '@house/editor-state';
import type { Building } from '@house/project-model';
import { castShadow } from '../geometry/shadow';
import { FloorPatterns } from '../shapes/FloorPatterns';
import { FacePaths } from './FacePaths';
import { houseScene, plateCorners, TABLE_SHADOW } from './house-scene';
import type { HouseScene } from './house-scene';
import { flatAt, GROUND } from './projection';
import { SiteModel } from './SiteModel';
import { PLATE } from './storeys';
import type { ModelOptions } from './storeys';
import { StoreyModel } from './StoreyModel';
export interface HouseModelProps extends ModelOptions {
  elements: Element[];
  building?: Building | undefined;
  /** The floor you are on: its plate is blue. */
  current?: string | undefined;
  /** The element you are working on. */
  selected?: string | undefined;
  /** Floor hatches and furniture lines, for a model drawn large. */
  detailed?: boolean | undefined;
}
/**
 * The house as a card model cut open at the height of the plan, seen from the south-west.
 * It is sized in em, one em to a metre: models that share a font size share a scale. A
 * stylesheet can read the size from --model-width and --model-height, and lift each floor
 * by its number, --storey.
 */
export const HouseModel = memo(function HouseModel({
  elements,
  building,
  floors,
  gap,
  site = false,
  ...marks
}: HouseModelProps): ReactElement {
  const prefix = useId();
  const scene = useMemo(
    () => houseScene(elements, building, { floors, gap, site }),
    [elements, building, floors, gap, site],
  );
  return (
    <svg
      className="plan house-model"
      viewBox={scene.viewBox.map((n) => n.toFixed(2)).join(' ')}
      style={sizeInMetres(scene.viewBox)}
      data-detail={marks.detailed ? 'full' : 'low'}
      aria-hidden="true"
    >
      <FloorPatterns prefix={prefix} />
      <path
        className="shade"
        transform={flatAt(scene.lowest)}
        d={castShadow(plateCorners(scene.plate), TABLE_SHADOW)}
      />
      {site && building && <SiteModel {...{ scene, elements, building, prefix }} />}
      {scene.storeys.map((storey, i) => (
        <StoreyModel
          key={storey.id}
          number={i}
          storey={storey}
          prefix={prefix}
          plate={site && storey.base === 0 ? -GROUND : PLATE}
          current={storey.id === marks.current}
          selected={marks.selected}
        />
      ))}
      <FacePaths pieces={scene.front} selected={marks.selected} />
    </svg>
  );
});
function sizeInMetres([, , width, height]: HouseScene['viewBox']): CSSProperties {
  const [wide, high] = [width.toFixed(2), height.toFixed(2)];
  return {
    ...{ '--model-width': wide, '--model-height': high },
    width: `${wide}em`,
    height: `${high}em`,
  };
}
