import type { WebGLRenderer } from 'three';
interface Timing {
  renders: number[];
  intervals: number[];
  previous: number;
  frames: number;
}
/** A longer pause means that nothing had to be drawn. It is not a slow frame. */
const PAUSE = 250;
const timings = new WeakMap<WebGLRenderer, Timing>();
/** Publishes frame times and resources on the canvas after every 60 drawn frames. */
export function recordRender(renderer: WebGLRenderer, duration: number): void {
  const now = performance.now();
  const timing = timings.get(renderer) ?? {
    renders: [],
    intervals: [],
    previous: now,
    frames: 0,
  };
  timings.set(renderer, timing);
  keep(timing.renders, duration);
  const interval = now - timing.previous;
  if (interval > 0 && interval < PAUSE) keep(timing.intervals, interval);
  timing.previous = now;
  timing.frames += 1;
  if (timing.frames % 60 === 0) publish(renderer, timing);
}
function keep(samples: number[], value: number): void {
  samples.push(value);
  if (samples.length > 60) samples.shift();
}
function slowest(samples: number[]): string {
  const sorted = [...samples].sort((a, b) => a - b);
  return (sorted[Math.floor(sorted.length * 0.95)] ?? 0).toFixed(3);
}
function publish(renderer: WebGLRenderer, timing: Timing): void {
  const { memory, programs, render } = renderer.info;
  Object.assign(renderer.domElement.dataset, {
    renderP95Ms: slowest(timing.renders),
    frameIntervalP95Ms: slowest(timing.intervals),
    drawCalls: String(render.calls),
    triangleCount: String(render.triangles),
    programCount: String(programs?.length ?? 0),
    geometryCount: String(memory.geometries),
    textureCount: String(memory.textures),
  });
}
