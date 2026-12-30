import type { Box } from '@house/project-model';
type Blocked = (x: number, y: number) => boolean;
interface Span {
  start: number;
  end: number;
  height: number;
}
/**
 * Clear rectangles inside `area` that cannot grow sideways or upwards, on a grid of
 * `step` metres. Standard largest-rectangle scan: one pass per row over column heights.
 */
export function clearBoxes(area: Box, step: number, blocked: Blocked): Box[] {
  const columns = Math.floor((area.right - area.x) / step + 1e-6);
  const rows = Math.floor((area.bottom - area.y) / step + 1e-6);
  const free = new Array<number>(Math.max(0, columns)).fill(0);
  const found: Box[] = [];
  for (let row = 0; row < rows; row++) {
    const y = area.y + (row + 0.5) * step;
    for (const [i, height] of free.entries())
      free[i] = blocked(area.x + (i + 0.5) * step, y) ? 0 : height + 1;
    for (const { start, end, height } of spans(free))
      found.push({
        x: area.x + start * step,
        y: area.y + (row + 1 - height) * step,
        right: area.x + end * step,
        bottom: area.y + (row + 1) * step,
      });
  }
  return found;
}
/** Rectangles under a row of column heights, each as tall as its lowest column. */
function spans(heights: number[]): Span[] {
  const open: Omit<Span, 'end'>[] = [];
  const found: Span[] = [];
  for (const [i, height] of [...heights, 0].entries()) {
    let start = i;
    while ((open.at(-1)?.height ?? 0) > height) {
      const { start: from, height: tall } = open.pop() ?? { start, height };
      found.push({ start: from, end: i, height: tall });
      start = from;
    }
    if (height > (open.at(-1)?.height ?? 0)) open.push({ start, height });
  }
  return found;
}
