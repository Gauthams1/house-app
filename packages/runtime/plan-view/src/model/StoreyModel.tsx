import type { CSSProperties, ReactElement } from 'react';
import type { Element } from '@house/editor-state';
import { closedPath, cornersOf } from '../geometry/shadow';
import { PlanElement } from '../PlanElement';
import { HouseShadows } from '../shapes/PlanShadows';
import { blockFaces, mergeFaces } from './blocks';
import type { Face, Stuff } from './blocks';
import { FacePaths } from './FacePaths';
import { flatAt } from './projection';
import type { Storey } from './storeys';
interface Props {
  storey: Storey;
  /** Counted from the lowest floor shown, which is 0. */
  number: number;
  /** Shared by all pattern and clip ids of one drawing. */
  prefix: string;
  /** Depth of the plate below the floor, in metres. */
  plate: number;
  current?: boolean;
  selected?: string | undefined;
}
/** One floor: its plate, the plan laid flat on it, then everything that stands up. */
export function StoreyModel({
  storey,
  number,
  prefix,
  plate,
  current = false,
  selected,
}: Props): ReactElement {
  const { id, base, rooms, slabs, voids, runs, objects, structure, pieces } = storey;
  const floors = [...rooms, ...slabs];
  const clip = `${prefix}floor-${id}`;
  return (
    <g
      className="storey"
      style={{ '--storey': number } as CSSProperties}
      transform={`translate(0 ${String(-base)})`}
    >
      {plateSides(floors, plate, current ? 'foam' : 'slab').map((f) => (
        <path key={f.className} className={f.className} d={f.d} />
      ))}
      <clipPath id={clip}>
        <path d={floors.map((e) => closedPath(cornersOf(e))).join('')} />
      </clipPath>
      <g transform={flatAt(0)} clipPath={`url(#${clip})`}>
        {[...slabs, ...rooms, ...voids].map((e) => (
          <PlanElement
            key={e.id}
            element={e}
            prefix={prefix}
            selected={e.id === selected}
          />
        ))}
        <HouseShadows runs={runs} objects={objects} structure={structure} />
      </g>
      <FacePaths pieces={pieces} selected={selected} />
    </g>
  );
}
/** Only the sides: the floor itself covers the tops, and those of rooms behind it. */
function plateSides(floors: Element[], plate: number, stuff: Stuff): Face[] {
  const sides = floors
    .flatMap((e) => blockFaces({ outline: cornersOf(e), bottom: -plate, top: 0, stuff }))
    .filter((f) => !f.className.endsWith('lid'))
    .sort((a, b) => a.className.localeCompare(b.className));
  return mergeFaces(sides);
}
