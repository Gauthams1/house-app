import { createAction } from '@reduxjs/toolkit';
import { projectFileSchema } from '@house/project-model';
import type { ProjectFile } from '@house/project-model';
export const projectFileOpened = createAction(
  'project/opened',
  (file: unknown): { payload: ProjectFile } => ({
    payload: projectFileSchema.parse(file),
  }),
);
