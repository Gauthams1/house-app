import { recordFrame } from './frame-timing';
import type { WebGLRenderer } from 'three';
interface Timing {
  samples: number[];
  frames: number;
}
const timings = new WeakMap<WebGLRenderer, Timing>();
export function recordRender(renderer: WebGLRenderer, duration: number): void {
  recordFrame(renderer);
  const timing = timings.get(renderer) ?? { samples: [], frames: 0 };
  timing.samples.push(duration);
  if (timing.samples.length > 60) timing.samples.shift();
  timing.frames += 1;
  timings.set(renderer, timing);
  if (timing.frames % 60 === 0) publish(renderer, timing);
}
function publish(renderer: WebGLRenderer, timing: Timing): void {
  const sorted = [...timing.samples].sort((a, b): number => a - b);
  const data = renderer.domElement.dataset;
  data['renderP95Ms'] = (sorted[Math.floor(sorted.length * 0.95)] ?? 0).toFixed(3);
  publishResources(renderer);
  data['renderCpuP95Ms'] = data['renderP95Ms'];
  data['renderSamples'] = String(timing.samples.length);
}
function publishResources(renderer: WebGLRenderer): void {
  const data = renderer.domElement.dataset;
  data['drawCalls'] = String(renderer.info.render.calls);
  data['programCount'] = String(renderer.info.programs?.length ?? 0);
  data['geometryCount'] = String(renderer.info.memory.geometries);
  data['textureCount'] = String(renderer.info.memory.textures);
  data['triangleCount'] = String(renderer.info.render.triangles);
}
