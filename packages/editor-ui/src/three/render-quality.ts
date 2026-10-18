import type { RenderSettings } from '@house/project-model';
export const renderQuality = {
  edit: { ratio: 1, shadow: 1024, transmission: 0.25, ao: false, anisotropy: 2 },
  balanced: { ratio: 1.5, shadow: 2048, transmission: 0.5, ao: true, anisotropy: 4 },
  presentation: { ratio: 2, shadow: 4096, transmission: 1, ao: true, anisotropy: 8 },
};
export function contactEnabled(settings: RenderSettings, view: unknown): boolean {
  return (
    settings.contact &&
    renderQuality[settings.quality].ao &&
    !['section', 'cutaway'].includes(String(view))
  );
}
