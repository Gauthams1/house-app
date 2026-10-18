import { z } from 'zod';
export const readArguments = z
  .object({
    id: z.string().min(1).max(80).optional(),
    levelId: z.string().min(1).max(80).optional(),
    kind: z.enum(['room', 'door', 'window', 'furniture', 'stair', 'ramp']).optional(),
    query: z.string().max(120).optional(),
    limit: z.number().int().min(1).max(200).default(50),
    cursor: z.string().max(200).optional(),
  })
  .strict();
export type ReadArguments = z.infer<typeof readArguments>;
export function page(items: unknown[], args: ReadArguments, revision: number): object {
  const start = cursorOffset(args.cursor, revision);
  const end = Math.min(items.length, start + args.limit);
  return {
    items: items.slice(start, end),
    total: items.length,
    revision,
    nextCursor: end < items.length ? `${String(revision)}:${String(end)}` : null,
  };
}
function cursorOffset(cursor: string | undefined, revision: number): number {
  if (!cursor) return 0;
  if (!/^\d+:\d+$/.test(cursor)) throw new Error('Invalid cursor');
  const [base, offset] = cursor.split(':').map(Number);
  if (base !== revision) throw new Error('Stale cursor; restart the read');
  if (offset === undefined || !Number.isSafeInteger(offset))
    throw new Error('Invalid offset');
  return offset;
}
