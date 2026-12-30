import { readFile, writeFile, rename, unlink, copyFile } from 'node:fs/promises';
import { randomUUID } from 'node:crypto';
import { z } from 'zod';
import type { ProjectFileInfo } from '@house/desktop-bridge';
import { fileInfoSchema, projectIdSchema } from './file-info';
const schema = z
  .object({
    version: z.literal(1),
    entries: z
      .array(z.object({ projectId: projectIdSchema, file: fileInfoSchema }).strict())
      .max(1000),
  })
  .strict();
let destination = '';
let bindings = new Map<string, ProjectFileInfo>();
export async function initializeProjectFiles(path: string): Promise<void> {
  destination = path;
  bindings = new Map();
  try {
    bindings = parseBindings(await readFile(path, 'utf8'));
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code !== 'ENOENT')
      await copyFile(path, `${path}.invalid-${randomUUID()}`);
  }
}
function parseBindings(text: string): Map<string, ProjectFileInfo> {
  if (text.length > 1_000_000) throw new Error('File locations registry too large');
  const data = schema.parse(JSON.parse(text));
  return new Map(data.entries.map((entry) => [entry.projectId, entry.file]));
}
export function boundFile(projectId: string): ProjectFileInfo | null {
  return bindings.get(projectIdSchema.parse(projectId)) ?? null;
}
/** Lists from before a file held one project can name it twice: the later one has it. */
export function boundProject(path: string): string | undefined {
  return [...bindings].reverse().find(([, file]) => file.path === path)?.[0];
}
/** A file holds one project: the one that was there before no longer belongs to it. */
export async function rememberFile(
  projectId: string,
  file: ProjectFileInfo,
): Promise<void> {
  const id = projectIdSchema.parse(projectId);
  const info = fileInfoSchema.parse(file);
  const next = new Map(
    [...bindings].filter(([other, { path }]) => other === id || path !== info.path),
  ).set(id, info);
  const entries = [...next]
    .slice(-1000)
    .map(([id, info]) => ({ projectId: id, file: info }));
  await writeBindings(JSON.stringify({ version: 1, entries }));
  bindings = new Map(entries.map((entry) => [entry.projectId, entry.file]));
}
async function writeBindings(text: string): Promise<void> {
  if (!destination) throw new Error('File location registry unavailable');
  const temporary = `${destination}.${randomUUID()}.tmp`;
  try {
    await writeFile(temporary, text, { mode: 0o600, flag: 'wx' });
    await rename(temporary, destination);
  } finally {
    await unlink(temporary).catch((): void => undefined);
  }
}
