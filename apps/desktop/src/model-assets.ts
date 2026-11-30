import type { FileHandle } from 'node:fs/promises';
import { open } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { assetCatalog } from '@house/project-model';
const MAX_BYTES = 50_000_000;
export async function modelData(value: unknown): Promise<Uint8Array> {
  if (typeof value !== 'string') throw new Error('Invalid asset ID');
  const asset = assetCatalog.find((entry): boolean => entry.id === value);
  if (
    !asset?.model ||
    !/^\.\/library\/[A-Za-z0-9_-]+\/[A-Za-z0-9_-]+\.glb$/.test(asset.model)
  )
    throw new Error('Unknown bundled model');
  const path = fileURLToPath(
    new URL(
      `../../../packages/shell/editor-ui/dist/${asset.model.slice(2)}`,
      import.meta.url,
    ),
  );
  const file = await open(path, 'r');
  try {
    return await readModel(file);
  } finally {
    await file.close();
  }
}

async function readModel(file: FileHandle): Promise<Uint8Array> {
  const size = (await file.stat()).size;
  if (size > MAX_BYTES || size < 12) throw new Error('Invalid model size');
  const buffer = Buffer.alloc(size);
  let offset = 0;
  while (offset < size) {
    const result = await file.read(buffer, offset, size - offset, null);
    if (!result.bytesRead) throw new Error('Incomplete model');
    offset += result.bytesRead;
  }
  return new Uint8Array(buffer);
}
