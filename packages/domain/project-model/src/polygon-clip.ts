import type { Point } from './spatial-geometry';
export function clipRoomPolygon(
  points: Point[],
  bounds: { width: number; depth: number },
): Point[] {
  let result = points;
  const edges = [
    { axis: 'x' as const, value: 0, minimum: true },
    { axis: 'x' as const, value: bounds.width, minimum: false },
    { axis: 'y' as const, value: 0, minimum: true },
    { axis: 'y' as const, value: bounds.depth, minimum: false },
  ];
  for (const edge of edges) result = clipEdge(result, edge);
  return result;
}
function clipEdge(
  points: Point[],
  edge: { axis: 'x' | 'y'; value: number; minimum: boolean },
): Point[] {
  const output: Point[] = [];
  points.forEach((current, index): void => {
    const previous = points[(index + points.length - 1) % points.length];
    if (!previous) return;
    const a = inside(previous, edge),
      b = inside(current, edge);
    if (a !== b) output.push(intersection(previous, current, edge));
    if (b) output.push(current);
  });
  return output;
}
function inside(
  point: Point,
  edge: { axis: 'x' | 'y'; value: number; minimum: boolean },
): boolean {
  return edge.minimum ? point[edge.axis] >= edge.value : point[edge.axis] <= edge.value;
}
function intersection(
  a: Point,
  b: Point,
  edge: { axis: 'x' | 'y'; value: number },
): Point {
  const t = (edge.value - a[edge.axis]) / (b[edge.axis] - a[edge.axis]);
  return { x: a.x + t * (b.x - a.x), y: a.y + t * (b.y - a.y) };
}
