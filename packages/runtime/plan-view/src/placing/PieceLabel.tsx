import type { ReactElement } from 'react';
import { partNames } from '@house/project-model';
import type { Box } from '@house/project-model';
import { partDefaults } from '@house/editor-state';
import type { Element, LengthFormat } from '@house/editor-state';
interface Props {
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
/** On the piece, or under it when it is too small for its own name. */
export function PieceLabel({ element, box, length }: Props): ReactElement | null {
  const words = wordsFor(element, length);
  if (!words) return null;
  const wide = Math.max(words[0].length * 7.6, words[1].length * 6.2) + 16;
  const fits = box.right - box.x >= wide && box.bottom - box.y >= 40;
  const x = (box.x + box.right) / 2;
  const y = fits ? (box.y + box.bottom) / 2 : box.bottom + 20;
  return (
    <g className={fits ? 'placing-label' : 'placing-label beside'}>
      <text className="name" x={x} y={y - 2}>
        {words[0]}
      </text>
      <text x={x} y={y + 13}>
        {words[1]}
      </text>
    </g>
  );
}
