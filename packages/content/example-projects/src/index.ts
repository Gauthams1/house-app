import { projectFileSchema } from '@house/project-model';
import type { ProjectFile } from '@house/project-model';
import henderson from '../projects/henderson.house.json';

// Replayed from recipes/henderson by `pnpm example:henderson`; a tooling test
// keeps the file and the recipe in sync.
const hendersonSource: unknown = henderson;

/** Henderson Residence: a concept desert house, illustrative dimensions only. */
export function hendersonResidence(name: string): ProjectFile {
  const file = projectFileSchema.parse(structuredClone(hendersonSource));
  return { ...file, name };
}
