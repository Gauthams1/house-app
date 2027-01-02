import { validTopology } from './topology/validation';
import { buildingSchema } from './building/building-schema';
import { validBuilding } from './building/building-validation';
import { elementSchema } from './element-schema';
import { withRealCarSize } from './car-size';
import { validRelations } from './spatial-validation';
export { elementSchema } from './element-schema';
import { validAttachments } from './relationships/evaluate';
import { z } from 'zod';
export const projectFileSchema = z
  .object({
    version: z.literal(1),
    name: z.string().trim().min(1).max(80),
    elements: z
      .array(elementSchema)
      .max(10000)
      .overwrite((all) => all.map(withRealCarSize)),
    building: buildingSchema.optional(),
  })
  .strict()
  .refine(
    (file): boolean =>
      new Set(file.elements.map((item): string => item.id)).size === file.elements.length,
    'Duplicate element IDs',
  )
  .refine(
    (file): boolean => validAttachments(file.elements),
    'Invalid attachment relationship or cached placement',
  )
  .refine(
    (file): boolean => validTopology(file.elements),
    'Invalid wall topology, opening or space boundary. Resolve partial/ambiguous walls before migration.',
  )
  .refine(
    (file): boolean => validRelations(file.elements),
    'Invalid room or doorway relationship',
  )
  .refine(
    (file): boolean => validBuilding(file.building, file.elements),
    'Invalid building or floor relationship',
  );
export type ProjectFile = z.infer<typeof projectFileSchema>;
export function parseProject(text: string): ProjectFile {
  if (text.length > 10_000_000) throw new Error('Project exceeds 10 MB limit');
  const value: unknown = JSON.parse(text);
  if (isNewer(value))
    throw new Error(
      'This project was saved by a newer version of Home. Update Home to open it.',
    );
  return projectFileSchema.parse(value);
}
/** Not damaged: only this version of Home cannot read it. */
function isNewer(value: unknown): boolean {
  const { version } = (value ?? {}) as { version?: unknown };
  return typeof version === 'number' && version > 1;
}
/** A name for a file of a project that every system takes. */
export function fileNameOf(title: string, extension: string): string {
  const name = title
    .replace(/[\p{Cc}\p{Bidi_Control}/\\:*?"<>|]/gu, ' ')
    .replace(/\s+/g, ' ')
    .replace(/ ,/g, ',')
    .replace(/^[ .]+|[ .]+$/g, '');
  return `${name || 'Project'}.${extension}`;
}
