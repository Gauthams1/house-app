import { createHash } from 'node:crypto';
import { basename, isAbsolute } from 'node:path';
import { z } from 'zod';
import { parseProject } from '@house/project-model';
import type { ProjectFileInfo } from '@house/desktop-bridge';
export const projectIdSchema = z.string().regex(/^[\w-]{1,80}$/);
export const fileInfoSchema = z
  .object({
    name: z.string().min(1).max(255),
    path: z.string().max(4096).refine(isAbsolute),
    digest: z.string().regex(/^[a-f0-9]{64}$/),
  })
  .strict();
export function fileInfo(path: string, text: string): ProjectFileInfo {
  return {
    path,
    name: basename(path),
    digest: createHash('sha256')
      .update(JSON.stringify(parseProject(text)))
      .digest('hex'),
  };
}
