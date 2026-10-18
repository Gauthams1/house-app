import { expect, it } from 'vitest';
import { queueFileTask } from './file-queue';
it('serializes file writes and recovers after a rejected write', async (): Promise<void> => {
  const events: string[] = [];
  const first = queueFileTask((): Promise<void> => {
    events.push('first');
    return Promise.reject(new Error('disk full'));
  });
  const next = queueFileTask((): Promise<void> => {
    events.push('next');
    return Promise.resolve();
  });
  await expect(first).rejects.toThrow('disk full');
  await next;
  expect(events).toEqual(['first', 'next']);
});
