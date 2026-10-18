import { fileDigest } from './file-snapshot';
const baselines = new Map<string, Promise<string>>();
export function baselineDigest(id: string, text: string): Promise<string> {
  const existing = baselines.get(id);
  if (existing) return existing;
  const digest = fileDigest(text);
  if (baselines.size >= 200) baselines.delete(baselines.keys().next().value ?? '');
  baselines.set(id, digest);
  return digest;
}
