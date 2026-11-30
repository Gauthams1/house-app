import { z } from 'zod';
import { preferencesSchema } from './preferences';
import { projectFileSchema } from './project-file';
const id = z.string().min(1).max(80);
export const appPageSchema = z.enum(['home', 'design', 'settings']);
export const appPreferencesSchema = z
  .object({
    units: preferencesSchema.shape.units.unwrap(),
    precision: preferencesSchema.shape.precision.unwrap(),
    showLabels: preferencesSchema.shape.showLabels.unwrap(),
    textureRepeat: preferencesSchema.shape.textureRepeat.unwrap(),
    zoom: preferencesSchema.shape.zoom.unwrap(),
    render: preferencesSchema.shape.render.unwrap(),
    sheet: preferencesSchema.shape.sheet.unwrap(),
    scale: preferencesSchema.shape.scale.unwrap(),
    lineWeight: preferencesSchema.shape.lineWeight.unwrap(),
  })
  .partial()
  .strict();
export const appCommandSchema = z.discriminatedUnion('type', [
  z
    .object({ type: z.literal('navigate'), page: appPageSchema, tab: id.optional() })
    .strict(),
  z.object({ type: z.literal('project-open'), projectId: id }).strict(),
  z
    .object({
      type: z.literal('project-create'),
      name: z.string().trim().min(1).max(80),
      template: z
        .enum(['blank', 'defaults', 'reference-villa', 'henderson-residence'])
        .default('blank'),
    })
    .strict(),
  z
    .object({
      type: z.literal('project-rename'),
      projectId: id,
      name: z.string().trim().min(1).max(80),
    })
    .strict(),
  z.object({ type: z.literal('project-trash'), projectId: id }).strict(),
  z.object({ type: z.literal('project-restore'), projectId: id }).strict(),
  z.object({ type: z.literal('project-save') }).strict(),
  z.object({ type: z.literal('project-import'), file: projectFileSchema }).strict(),
  z
    .object({
      type: z.literal('view'),
      view: z.enum(['plan', '3d']),
      levelId: id.optional(),
    })
    .strict(),
  z.object({ type: z.literal('select'), elementId: id.optional() }).strict(),
  z
    .object({
      type: z.literal('preferences'),
      patch: appPreferencesSchema,
      theme: z.enum(['light', 'dark', 'system']).optional(),
      grid: z.boolean().optional(),
    })
    .strict(),
  z.object({ type: z.literal('history'), direction: z.enum(['undo', 'redo']) }).strict(),
]);
export const appRequestSchema = z
  .object({
    revision: z.number().int().nonnegative(),
    command: appCommandSchema,
  })
  .strict();
export const appDeliverySchema = appRequestSchema.extend({ id });
export const appReceiptSchema = z.object({ id, error: z.string().max(2000) }).strict();
export const appSummarySchema = z
  .object({
    id,
    name: z.string().min(1).max(80),
    updatedAt: z.number(),
    deletedAt: z.number().positive().optional(),
    elements: z.number().int().nonnegative(),
    levels: z.number().int().nonnegative(),
  })
  .strict();
export const appSnapshotSchema = z
  .object({
    revision: z.number().int().nonnegative(),
    page: appPageSchema,
    tab: id,
    settingsTabs: z.array(id).max(50).default([]),
    view: z.enum(['plan', '3d']),
    selected: z.string().max(80),
    activeProjectId: z.string().max(80),
    activeLevel: id,
    readOnly: z.boolean(),
    persistent: z.boolean(),
    preferences: appPreferencesSchema,
    theme: z.enum(['light', 'dark', 'system']),
    grid: z.boolean(),
    projects: z.array(appSummarySchema).max(100),
  })
  .strict();
export type AppCommand = z.infer<typeof appCommandSchema>;
export type AppRequest = z.infer<typeof appRequestSchema>;
export type AppSnapshot = z.infer<typeof appSnapshotSchema>;
