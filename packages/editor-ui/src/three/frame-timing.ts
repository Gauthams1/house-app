import type { WebGLRenderer } from 'three';
interface FrameTiming {
  previous: number;
  intervals: number[];
  frames: number;
}
const timings = new WeakMap<WebGLRenderer, FrameTiming>();
export function recordFrame(renderer: WebGLRenderer): void {
  const now = performance.now(),
    timing = timings.get(renderer) ?? { previous: now, intervals: [], frames: 0 };
  if (timing.previous !== now) timing.intervals.push(now - timing.previous);
  if (timing.intervals.length > 60) timing.intervals.shift();
  timing.previous = now;
  timing.frames += 1;
  timings.set(renderer, timing);
  if (timing.frames % 60 === 0) publish(renderer, timing.intervals);
}
function publish(renderer: WebGLRenderer, intervals: number[]): void {
  const sorted = [...intervals].sort((a, b) => a - b);
  renderer.domElement.dataset['frameIntervalP95Ms'] = (
    sorted[Math.floor(sorted.length * 0.95)] ?? 0
  ).toFixed(3);
}
