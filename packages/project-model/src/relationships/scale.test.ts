import { expect, it } from 'vitest';
import { component } from './fixtures.test-support';
import { resolveAttachments } from './evaluate';
import { attachmentDependents } from './query';
import type { ModelElement } from '../element-schema';
function chain(count: number): ModelElement[] {
  return Array.from({ length: count }, (_, n) => ({
    ...component(String(n)),
    ...(n
      ? {
          attachment: {
            hostId: String(n - 1),
            frame: 'origin' as const,
            local: { x: 0, y: 0, z: 0, rotation: 0 },
          },
        }
      : { x: 6 }),
  }));
}
it('evaluates a deep 1000-element chain iteratively and reports its dependency closure', () => {
  const elements = chain(1000),
    samples: number[] = [];
  const before = process.memoryUsage().heapUsed;
  for (let n = 0; n < 30; n += 1) {
    const start = performance.now();
    expect(resolveAttachments(elements).at(-1)?.x).toBe(6);
    samples.push(performance.now() - start);
  }
  samples.sort((a, b) => a - b);
  expect(attachmentDependents(elements, '0')).toHaveLength(999);
  console.info(
    'RELATIONSHIP_PROFILE',
    JSON.stringify({
      elements: elements.length,
      samples: samples.length,
      p95Ms: samples[28],
      heapDeltaBytes: process.memoryUsage().heapUsed - before,
    }),
  );
});
