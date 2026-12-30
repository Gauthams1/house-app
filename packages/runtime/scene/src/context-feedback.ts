/** Time the browser gets to bring the graphics context back by itself. */
const PATIENCE = 1500;
/** Reports a lost graphics context once: when it is back, or when it does not come back. */
export function watchContext(canvas: HTMLCanvasElement, lost: () => void): () => void {
  let timer: ReturnType<typeof setTimeout> | undefined;
  const report = (): void => {
    stop();
    lost();
  };
  const onLost = (event: Event): void => {
    event.preventDefault();
    timer ??= setTimeout(report, PATIENCE);
  };
  const stop = (): void => {
    clearTimeout(timer);
    canvas.removeEventListener('webglcontextlost', onLost);
    canvas.removeEventListener('webglcontextrestored', report);
  };
  canvas.addEventListener('webglcontextlost', onLost);
  canvas.addEventListener('webglcontextrestored', report);
  return stop;
}
