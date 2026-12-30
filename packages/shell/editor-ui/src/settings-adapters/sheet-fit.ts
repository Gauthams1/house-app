import type { Element, Preferences } from '@house/editor-state';
import { planBounds } from '@house/plan-view';
/** Paper sizes in millimetres, and the share of them that the drawing may take. */
const papers = { A3: [420, 297], A4: [297, 210] } as const;
const SHARE = { width: 0.94, height: 0.79 };
/** Whether the rooms of a floor stay inside the frame at the chosen scale. */
export function fitsSheet(
  elements: Element[],
  { sheet, scale }: Pick<Preferences, 'sheet' | 'scale'>,
): boolean {
  const { width, depth } = planBounds(elements);
  const [paperWidth, paperHeight] = papers[sheet];
  const millimetres = 1000 / Number(scale);
  return (
    width * millimetres <= paperWidth * SHARE.width &&
    depth * millimetres <= paperHeight * SHARE.height
  );
}
