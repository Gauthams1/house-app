import type { WebGLRenderer } from 'three';
interface TimerExtension {
  TIME_ELAPSED_EXT: number;
  GPU_DISJOINT_EXT: number;
}
export class GpuTimer {
  private readonly gl: WebGL2RenderingContext;
  private readonly ext: TimerExtension | null;
  private readonly pending: WebGLQuery[] = [];
  private readonly samples: number[] = [];
  private active: WebGLQuery | null = null;
  private frame = 0;
  constructor(private readonly renderer: WebGLRenderer) {
    this.gl = renderer.getContext() as WebGL2RenderingContext;
    this.ext = this.gl.getExtension(
      'EXT_disjoint_timer_query_webgl2',
    ) as TimerExtension | null;
    renderer.domElement.dataset['gpuTiming'] = this.ext ? 'warming' : 'unavailable';
  }
  begin(): void {
    this.poll();
    this.frame += 1;
    if (!this.ext || this.frame % 30 !== 0 || this.pending.length >= 4) return;
    this.active = this.gl.createQuery();
    this.gl.beginQuery(this.ext.TIME_ELAPSED_EXT, this.active);
  }
  end(): void {
    if (!this.ext || !this.active) return;
    this.gl.endQuery(this.ext.TIME_ELAPSED_EXT);
    this.pending.push(this.active);
    this.active = null;
  }
  dispose(): void {
    for (const query of this.pending) this.gl.deleteQuery(query);
    this.pending.length = 0;
  }
  private poll(): void {
    if (!this.ext) return;
    if (this.gl.getParameter(this.ext.GPU_DISJOINT_EXT)) {
      this.discard();
      return;
    }
    const query = this.pending[0];
    if (!query || !this.gl.getQueryParameter(query, this.gl.QUERY_RESULT_AVAILABLE))
      return;
    const nanoseconds = Number(this.gl.getQueryParameter(query, this.gl.QUERY_RESULT));
    this.gl.deleteQuery(query);
    this.pending.shift();
    this.publish(nanoseconds / 1e6);
  }
  private discard(): void {
    this.dispose();
    this.samples.length = 0;
    this.renderer.domElement.dataset['gpuTiming'] = 'disjoint';
    delete this.renderer.domElement.dataset['gpuP95Ms'];
  }
  private publish(ms: number): void {
    this.samples.push(ms);
    if (this.samples.length > 60) this.samples.shift();
    const sorted = [...this.samples].sort((a, b) => a - b);
    const data = this.renderer.domElement.dataset;
    data['gpuTiming'] = 'measured';
    data['gpuP95Ms'] = (sorted[Math.floor(sorted.length * 0.95)] ?? 0).toFixed(3);
    data['gpuSamples'] = String(this.samples.length);
  }
}
