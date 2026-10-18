import { expect, it } from 'vitest';
import { gzipSync, gunzipSync } from 'node:zlib';
import { encodeHouseFile, decodeHouseFile, MAX_PROJECT_BYTES } from './project-binary';
import { referenceVilla } from './reference-villa';
const text = JSON.stringify({ version: 1, name: 'House', elements: [] });
it('writes real gzip binary and interoperates with standard gzip readers', async () => {
  const data = await encodeHouseFile(text);
  expect([...data.subarray(0, 2)]).toEqual([31, 139]);
  expect(JSON.parse(gunzipSync(data).toString())).toEqual(JSON.parse(text));
  expect(JSON.parse(await decodeHouseFile(data))).toEqual(JSON.parse(text));
});
it('imports legacy JSON and rejects unsupported document versions', async () => {
  expect(await decodeHouseFile(new TextEncoder().encode(text))).toBe(text);
  await expect(
    decodeHouseFile(gzipSync(text.replace('"version":1', '"version":999'))),
  ).rejects.toThrow();
});
it('rejects truncation and failed gzip checksum validation', async () => {
  const data = await encodeHouseFile(text);
  await expect(decodeHouseFile(data.slice(0, -4))).rejects.toThrow();
  data[data.length - 8] = (data[data.length - 8] ?? 0) ^ 255;
  await expect(decodeHouseFile(data)).rejects.toThrow();
});
it('bounds decoded bytes even for small compressed bombs', async () => {
  const bomb = gzipSync(Buffer.alloc(MAX_PROJECT_BYTES + 1, 32));
  expect(bomb.length).toBeLessThan(20_000);
  await expect(decodeHouseFile(bomb)).rejects.toThrow('Project too large');
});
it('compresses the complete reference building without losing model relationships', async () => {
  const file = referenceVilla('Compression fixture');
  const source = JSON.stringify(file);
  const binary = await encodeHouseFile(source);
  const restored: unknown = JSON.parse(await decodeHouseFile(binary));
  expect(restored).toEqual(JSON.parse(source));
  expect(binary.length).toBeLessThan(new TextEncoder().encode(source).length / 2);
});
