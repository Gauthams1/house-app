import { parseProject } from './project-file';
export const MAX_PROJECT_BYTES = 10_000_000;
export const MAX_HOUSE_FILE_BYTES = 10_100_000;
export async function encodeHouseFile(text: string): Promise<Uint8Array<ArrayBuffer>> {
  const data = new TextEncoder().encode(JSON.stringify(parseProject(text)));
  if (data.byteLength > MAX_PROJECT_BYTES) throw new Error('Project too large');
  const stream = new Blob([data]).stream().pipeThrough(new CompressionStream('gzip'));
  return collectProjectBytes(stream, MAX_HOUSE_FILE_BYTES);
}
export async function decodeHouseFile(data: Uint8Array): Promise<string> {
  if (data.byteLength > MAX_HOUSE_FILE_BYTES) throw new Error('Project too large');
  const compressed = data[0] === 0x1f && data[1] === 0x8b;
  const bytes = compressed ? await decompress(data) : data;
  if (bytes.byteLength > MAX_PROJECT_BYTES) throw new Error('Project too large');
  const text = new TextDecoder('utf-8', { fatal: true }).decode(bytes);
  return JSON.stringify(parseProject(text));
}
async function decompress(data: Uint8Array): Promise<Uint8Array<ArrayBuffer>> {
  const stream = new Blob([new Uint8Array(data)])
    .stream()
    .pipeThrough(new DecompressionStream('gzip'));
  return collectProjectBytes(stream, MAX_PROJECT_BYTES);
}
async function collectProjectBytes(
  stream: ReadableStream<Uint8Array>,
  limit: number,
): Promise<Uint8Array<ArrayBuffer>> {
  const reader = stream.getReader();
  try {
    return await readChunks(reader, limit);
  } finally {
    await reader.cancel().catch((): void => undefined);
    reader.releaseLock();
  }
}
async function readChunks(
  reader: ReadableStreamDefaultReader<Uint8Array>,
  limit: number,
): Promise<Uint8Array<ArrayBuffer>> {
  const chunks: Uint8Array[] = [];
  let size = 0;
  for (let next = await reader.read(); !next.done; next = await reader.read()) {
    size += next.value.byteLength;
    if (size > limit) throw new Error('Project too large');
    chunks.push(next.value);
  }
  return concatenate(chunks, size);
}

function concatenate(chunks: Uint8Array[], size: number): Uint8Array<ArrayBuffer> {
  const result = new Uint8Array(size);
  let offset = 0;
  for (const chunk of chunks) {
    result.set(chunk, offset);
    offset += chunk.byteLength;
  }
  return result;
}
