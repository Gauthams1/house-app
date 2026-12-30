import type { ReactElement } from 'react';
import { isExplicitWall } from '@house/project-model';
import type { Building } from '@house/project-model';
import type { Element } from '@house/editor-state';
import { PlanElement } from '../PlanElement';
import type { Guide } from './snap-lines';
/** Parts that have a drawing of their own. Everything else is a sheet of blue foam. */
const drawn = new Set(['planting', 'light', 'solar', 'gate']);
const isSheet = (e: Element): boolean =>
  e.kind === 'room' ||
  e.kind === 'void' ||
  (e.kind === 'component' && !drawn.has(e.architecture?.type ?? ''));
interface Props {
  element: Element;
  building: Building | undefined;
  /** Wall around a window, in metres. */
  thickness: number;
}
/** The piece at its true size, in the units of the plan. */
export function PieceGhost({ element: e, building, thickness }: Props): ReactElement {
  if (!isSheet(e))
    return <PlanElement element={e} building={building} thickness={thickness} selected />;
  return (
    <rect
      className={e.kind === 'room' ? 'placing-room' : 'placing-sheet'}
      y={isExplicitWall(e) ? -e.depth * 25 : 0}
      width={e.width * 50}
      height={e.depth * 50}
      transform={`translate(${String(e.x * 50)} ${String(e.y * 50)}) rotate(${String(e.rotation)})`}
    />
  );
}
export function GuideLines({ guides }: { guides: Guide[] }): ReactElement {
  const lines = guides.map(
    ({ from, to }): string =>
      `M${String(from.x * 50)} ${String(from.y * 50)}L${String(to.x * 50)} ${String(to.y * 50)}`,
  );
  return <path className="placing-guide" d={lines.join('')} />;
}
