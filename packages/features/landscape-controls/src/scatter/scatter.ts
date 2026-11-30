/** Pure, deterministic plant scatter. Coordinates are plot metres; points are centres. */
export interface Point {
  x: number;
  y: number;
}
export interface Rect {
  x: number;
  y: number;
  width: number;
  depth: number;
}
export interface ScatterInput {
  /** Region to fill; it is clamped to the plot. */
  area: Rect;
  plot: { width: number; depth: number };
  /** Rectangles no plant may overlap (the building footprint). */
  exclude: Rect[];
  /** Plants already standing; new plants keep their spacing from these too. */
  existing: Point[];
  count: number;
  seed: number;
  /** Minimum centre-to-centre distance in metres. */
  spacing: number;
  /** Half the plant footprint (x, y), so the whole plant stays inside. */
  half: Point;
}

/** mulberry32: small seeded generator, identical output for the same seed. */
export function seededRandom(seed: number): () => number {
  let state = seed >>> 0;
  return (): number => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

interface Range {
  min: number;
  max: number;
}
const cm = (n: number): number => Math.round(n * 100) / 100;
/** Centre range whose cm-rounded values keep the whole plant inside the plot. */
function span(start: number, length: number, limit: number, half: number): Range {
  return {
    min: Math.ceil((Math.max(start, 0) + half) * 100) / 100,
    max: Math.floor((Math.min(start + length, limit) - half) * 100) / 100,
  };
}
function overlapsBox(p: Point, half: Point, rect: Rect): boolean {
  return (
    p.x + half.x > rect.x &&
    p.x - half.x < rect.x + rect.width &&
    p.y + half.y > rect.y &&
    p.y - half.y < rect.y + rect.depth
  );
}
function accepted(p: Point, input: ScatterInput, placed: Point[]): boolean {
  if (input.exclude.some((rect): boolean => overlapsBox(p, input.half, rect)))
    return false;
  return [...input.existing, ...placed].every(
    (q): boolean => Math.hypot(q.x - p.x, q.y - p.y) >= input.spacing,
  );
}

/**
 * Up to `count` points: same input, same output. Fewer come back when the region cannot
 * hold that many at this spacing (bounded rejection sampling, 40 tries per plant).
 */
export function scatterPoints(input: ScatterInput): Point[] {
  const { area, plot, half } = input;
  const xs = span(area.x, area.width, plot.width, half.x);
  const ys = span(area.y, area.depth, plot.depth, half.y);
  if (xs.max < xs.min || ys.max < ys.min) return [];
  const random = seededRandom(input.seed);
  const placed: Point[] = [];
  for (let tries = 0; tries < input.count * 40 && placed.length < input.count; tries++) {
    const p = {
      x: cm(xs.min + random() * (xs.max - xs.min)),
      y: cm(ys.min + random() * (ys.max - ys.min)),
    };
    if (accepted(p, input, placed)) placed.push(p);
  }
  return placed;
}
