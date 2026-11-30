import { z } from 'zod';
export const renderSettingsSchema = z
  .object({
    quality: z.enum(['edit', 'balanced', 'presentation']).default('balanced'),
    exposure: z.number().min(-2).max(2).default(0),
    environment: z.number().min(0).max(2).default(0.75),
    rotation: z.number().min(0).max(360).default(40),
    sun: z.number().min(0).max(5).default(2.6),
    azimuth: z.number().min(0).max(360).default(308),
    elevation: z.number().min(5).max(85).default(51),
    contact: z.boolean().default(true),
    fov: z.number().min(25).max(75).default(45),
    texture: z.number().min(0.25).max(4).default(1),
  })
  .strict();
export type RenderSettings = z.infer<typeof renderSettingsSchema>;
export const defaultRenderSettings = renderSettingsSchema.parse({});
