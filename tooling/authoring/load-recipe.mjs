import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';

const readJson = (path) => JSON.parse(readFileSync(path, 'utf8'));

/**
 * A recipe manifest lists step files next to it, so each step stays small:
 * `{ version, name, start, steps: [{ id, label, file }] }`.
 */
export function loadRecipe(manifestPath) {
  const manifest = readJson(manifestPath);
  const dir = dirname(manifestPath);
  const steps = manifest.steps.map(({ id, label, file }) => ({
    id,
    label,
    ops: readJson(join(dir, file)),
  }));
  return { ...manifest, steps };
}
