let pending: Promise<unknown> = Promise.resolve();
export function queueFileTask<T>(task: () => Promise<T>): Promise<T> {
  const operation = pending.then(task);
  pending = operation.catch((): void => undefined);
  return operation;
}
