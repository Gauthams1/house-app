import { mcpReadCatalog } from '@house/desktop-bridge';
import { z } from 'zod';
import { readArguments } from './mcp-read-schema';
export const readDescriptions: Record<string, string> = Object.fromEntries(
  mcpReadCatalog.map((t) => [t.name, t.description]),
);
export const readTools = Object.entries(readDescriptions).map(
  ([name, description]): object => ({
    name,
    description,
    inputSchema: z.toJSONSchema(readArguments),
    annotations: { readOnlyHint: true, destructiveHint: false, openWorldHint: false },
  }),
);
