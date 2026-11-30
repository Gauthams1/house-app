import { renderSettingsSchema } from './render-settings';
import { assetCatalog } from '@house/asset-catalog';
import { z } from 'zod';
export const preferencesSchema = z
  .object({
    developerMode: z.boolean().default(false),
    render: renderSettingsSchema.default(() => renderSettingsSchema.parse({})),
    favorites: z.array(z.string().max(80)).max(110).default([]),
    members: z
      .array(
        z
          .object({
            name: z.string().trim().min(1).max(80),
            role: z.enum(['architect', 'reviewer']),
          })
          .strict(),
      )
      .max(50)
      .default([]),
    reviews: z
      .array(
        z
          .object({ text: z.string().trim().min(1).max(1000), resolved: z.boolean() })
          .strict(),
      )
      .max(200)
      .default([]),
    updateFeed: z
      .string()
      .refine(
        (value): boolean => !value || /^https:\/\/[^\s]+$/.test(value),
        'Use an HTTPS release manifest URL',
      )
      .default(''),
    office: z.string().trim().min(1).max(80).default('Your architecture studio'),
    projectName: z.string().trim().min(1).max(80).default('Courtyard House'),
    author: z.string().trim().max(80).default('Architect'),
    units: z.enum(['m', 'mm', 'ft']).default('m'),
    precision: z.enum(['0', '1', '2', '3']).default('2'),
    defaultWidth: z.number().min(1).max(20).default(5),
    defaultDepth: z.number().min(1).max(20).default(4),
    defaultFinish: z
      .string()
      .refine(
        (value): boolean =>
          value === 'stone' ||
          value === 'timber' ||
          assetCatalog.some(
            (asset): boolean => asset.id === value && Boolean(asset.texture),
          ),
        'Choose a local material ID',
      )
      .default('MAT-005'),
    sheet: z.enum(['A4', 'A3']).default('A3'),
    scale: z.enum(['50', '100', '200']).default('100'),
    lineWeight: z.number().min(0.1).max(2).default(0.35),
    showLabels: z.boolean().default(true),
    textureRepeat: z.number().min(0.1).max(10).default(1),
    autosave: z.boolean().default(true),
    recoveryCount: z.number().int().min(1).max(20).default(5),
    historyLimit: z.number().int().min(1).max(100).default(50),
    undoKey: z.enum(['z', 'u']).default('z'),
    redoKey: z.enum(['y', 'r']).default('y'),
    assetKey: z.enum(['b', 'a']).default('b'),
    zoom: z.number().min(0.6).max(1.2).default(1),
    role: z.enum(['architect', 'reviewer']).default('architect'),
    exportFormat: z.enum(['json', 'svg', 'csv']).default('json'),
    localRecovery: z.boolean().default(true),
    showUnavailable: z.boolean().default(true),
    thumbnailMode: z.enum(['lazy', 'eager']).default('lazy'),
  })
  .strict();
export type Preferences = z.infer<typeof preferencesSchema>;
export const defaultPreferences = preferencesSchema.parse({});

export function resetWorkspacePreferences(current: Preferences): Preferences {
  return {
    ...defaultPreferences,
    projectName: current.projectName,
    members: current.members,
    reviews: current.reviews,
  };
}
