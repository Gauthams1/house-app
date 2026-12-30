import type { ReactElement } from 'react';
import { isExplicitWall, partNames } from '@house/project-model';
import type { Box, Building } from '@house/project-model';
import { partDefaults } from '@house/editor-state';
import type { Element, LengthFormat } from '@house/editor-state';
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
interface LabelProps {
  element: Element;
  /** What the piece covers, in pixels. */
  box: Box;
  length: LengthFormat;
}
/** Name and size of a room or building part. Library items are known by their look. */
function wordsFor(
  e: Element,
  length: LengthFormat,
): [name: string, size: string] | undefined {
  const { width, depth, architecture } = e;
  const both = `${length(width).replace(/\s\S+$/, '')} × ${length(depth)}`;
  if (e.kind === 'room') return ['New room', both];
  if (e.kind === 'void') return [e.name, both];
  if (!architecture) return undefined;
  const { shape } = partDefaults[architecture.type];
  return [partNames[architecture.type], shape === 'line' ? length(width) : both];
}
/** On the piece, or under it on a ground of its own when it is too small for its name. */
export function PieceLabel({ element, box, length }: LabelProps): ReactElement | null {
  const words = wordsFor(element, length);
  if (!words) return null;
  const wide = Math.max(words[0].length * 7.6, words[1].length * 5.5) + 16;
  const fits = box.right - box.x >= wide && box.bottom - box.y >= 40;
  const x = (box.x + box.right) / 2;
  const y = fits ? (box.y + box.bottom) / 2 : box.bottom + 24;
  return (
    <g className={fits ? 'placing-label' : 'placing-label beside'}>
      {!fits && <rect x={x - wide / 2} y={y - 17} width={wide} height={36} />}
      <text className="name" x={x} y={y - 2}>
        {words[0]}
      </text>
      <text x={x} y={y + 13}>
        {words[1]}
      </text>
    </g>
  );
}
