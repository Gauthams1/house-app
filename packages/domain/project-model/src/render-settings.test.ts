import { expect, it } from 'vitest';
import { preferencesSchema } from './preferences';
import { defaultRenderSettings, renderSettingsSchema } from './render-settings';
it('migrates legacy workspace preferences to complete render defaults', () => {
  expect(preferencesSchema.parse({ office: 'Studio' }).render).toEqual(
    defaultRenderSettings,
  );
});
it('rejects unsafe render values and unknown fields at the persistence boundary', () => {
  for (const patch of [
    { exposure: NaN },
    { sun: Infinity },
    { fov: 0 },
    { quality: 'ultra' },
    { texture: 0 },
    { elevation: 90 },
    { environment: -1 },
    { extra: true },
  ]) {
    expect(renderSettingsSchema.safeParse(patch).success).toBe(false);
  }
});
