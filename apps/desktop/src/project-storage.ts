import type { FileHandle } from 'node:fs/promises';
import { open, rename, unlink } from 'node:fs/promises';
import { randomUUID } from 'node:crypto';
import {
  encodeHouseFile,
  decodeHouseFile,
  MAX_HOUSE_FILE_BYTES,
} from '@house/project-model';
async function writeTemporary(path: string, content: Uint8Array): Promise<void> {
  const file = await open(path, 'wx', 0o600);
  try {
    await file.writeFile(content);
    await file.sync();
  } finally {
    await file.close();
  }
}
export async function saveProjectFile(path: string, value: unknown): Promise<void> {
  if (typeof value !== 'string') throw new Error('Invalid project content');
  const content = await encodeHouseFile(value);
  const temporary = `${path}.${randomUUID()}.tmp`;
  try {
    await writeTemporary(temporary, content);
    await rename(temporary, path);
  } finally {
    await unlink(temporary).catch((): void => undefined);
  }
}
async function readBounded(file: FileHandle): Promise<Uint8Array> {
  const buffer = Buffer.alloc(MAX_HOUSE_FILE_BYTES + 1);
  let offset = 0;
  while (offset < buffer.length) {
    const { bytesRead } = await file.read(buffer, offset, buffer.length - offset, null);
    if (!bytesRead) break;
    offset += bytesRead;
  }
  if (offset > MAX_HOUSE_FILE_BYTES) throw new Error('Project too large');
  return buffer.subarray(0, offset);
}
export async function readProjectFile(path: string): Promise<string> {
  const file = await open(path, 'r');
  try {
    if (!(await file.stat()).isFile()) throw new Error('Choose a project file');
    return await decodeHouseFile(await readBounded(file));
  } finally {
    await file.close();
  }
}
