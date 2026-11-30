import { open } from 'node:fs/promises';
import type { FileHandle } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
export async function environmentData(id: unknown): Promise<Uint8Array> {
  if (id !== 'ENV-001') throw new Error('Unknown bundled environment');
  const path = fileURLToPath(
    new URL(
      '../../../packages/shell/editor-ui/dist/environment/residential-sunset.hdr',
      import.meta.url,
    ),
  );
  const file = await open(path, 'r');
  try {
    return await readHDR(file);
  } finally {
    await file.close();
  }
}
async function readHDR(file: FileHandle): Promise<Uint8Array> {
  const size = (await file.stat()).size;
  if (size < 12 || size > 10_000_000) throw new Error('Invalid environment size');
  const buffer = Buffer.alloc(size);
  let offset = 0;
  while (offset < size) {
    const result = await file.read(buffer, offset, size - offset, null);
    if (!result.bytesRead) throw new Error('Incomplete environment');
    offset += result.bytesRead;
  }
  return new Uint8Array(buffer);
}
