import type { Harness, ToolReply } from './harness.test-support';

/** What an accepted write returns (`id` is a delivery id, never an element id). */
export interface Receipt {
  deliveryId: string;
  revision: number;
  error: string;
  created: string[];
  changed: string[];
  deleted: string[];
}
/**
 * A scripted client: it reads and writes through the real MCP tools like a model would,
 * carrying the revision from each receipt into the next write.
 */
export interface Agent {
  readonly harness: Harness;
  revision(): number;
  /** A read tool's `data`; throws when the server answers with an error. */
  read<T>(tool: string, args?: object): Promise<T>;
  /** A write with the carried revision; throws on error, returns the receipt. */
  write(tool: string, args: object): Promise<Receipt>;
  /** Any call, no throw; a receipt still moves the carried revision. */
  raw(tool: string, args?: object): Promise<ToolReply>;
  /** Adopt a revision learned from an error (`currentRevision`). */
  adopt(revision: number): void;
}
function fail(tool: string, reply: ToolReply): Error {
  return new Error(`${tool} failed: ${reply.text}`);
}
export async function createAgent(harness: Harness): Promise<Agent> {
  const start = await harness.call('house_server_info');
  let revision = Number(start.structured['revision']);
  const read = async <T>(tool: string, args: object = {}): Promise<T> => {
    const reply = await harness.call(tool, args);
    if (reply.isError) throw fail(tool, reply);
    return reply.structured['data'] as T;
  };
  const write = async (tool: string, args: object): Promise<Receipt> => {
    const reply = await harness.call(tool, { revision, ...args });
    if (reply.isError) throw fail(tool, reply);
    const receipt = reply.structured['data'] as Receipt;
    revision = receipt.revision;
    return receipt;
  };
  return {
    harness,
    revision: () => revision,
    read,
    write,
    raw: async (tool, args = {}): Promise<ToolReply> => {
      const reply = await harness.call(tool, { revision, ...args });
      const data = reply.structured['data'] as Partial<Receipt> | undefined;
      if (!reply.isError && typeof data?.deliveryId === 'string')
        revision = data.revision ?? revision;
      return reply;
    },
    adopt: (next): void => {
      revision = next;
    },
  };
}
