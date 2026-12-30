import type { ReactElement } from 'react';
import type { Element } from '@house/editor-state';
import type { Building } from '@house/project-model';
import { CirculationShape } from './CirculationShape';
import { ComponentShape } from './ComponentShape';
import { floorFinish } from './floor-finish';
import { hatchId } from './FloorPatterns';
import { DoorShape, WindowShape } from './OpeningShape';
import { SymbolShape } from './SymbolShape';
export interface ShapeProps {
  element: Element;
  building?: Building | undefined;
  /** Keeps pattern ids unique when several drawings share a page. */
  prefix?: string | undefined;
  /** Wall thickness around a door or window, in metres. */
  thickness?: number | undefined;
}
export function ElementShape({
  element: e,
  building,
  prefix = '',
  thickness = 0.12,
}: ShapeProps): ReactElement {
  if (e.circulation) return <CirculationShape element={e} building={building} />;
  switch (e.kind) {
    case 'door':
      return <DoorShape element={e} />;
    case 'window':
      return <WindowShape element={e} thickness={thickness} />;
    case 'furniture':
      return <SymbolShape element={e} />;
    case 'void':
      return <VoidShape element={e} />;
    case 'component':
      return <ComponentShape element={e} prefix={prefix} />;
    default:
      return <FloorShape element={e} prefix={prefix} />;
  }
}
function FloorShape({
  element: e,
  prefix,
}: {
  element: Element;
  prefix: string;
}): ReactElement {
  return (
    <rect
      className="floor"
      width={e.width * 50}
      height={e.depth * 50}
      fill={`url(#${hatchId(prefix, floorFinish(e.material))})`}
    />
  );
}
/** Open to the floor below: the usual dashed box with a cross. */
function VoidShape({ element: e }: { element: Element }): ReactElement {
  const [w, d] = [String(e.width * 50), String(e.depth * 50)];
  return (
    <>
      <rect className="opening" width={w} height={d} />
      <path className="cross" d={`M0 0L${w} ${d}M${w} 0L0 ${d}`} />
    </>
  );
}
