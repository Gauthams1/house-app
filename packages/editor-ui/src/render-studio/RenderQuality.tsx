import { Button } from '@house/ui';
import type { ReactElement } from 'react';
import type { RenderSettings } from '@house/project-model';
import { RenderRange } from './RenderRange';
export function RenderQuality({
  value,
  change,
}: {
  value: RenderSettings;
  change: (patch: Partial<RenderSettings>) => void;
}): ReactElement {
  return (
    <section>
      <h3>Quality</h3>
      <div className="render-quality" role="group" aria-label="Render quality">
        {(['edit', 'balanced', 'presentation'] as const).map((quality) => (
          <Button
            type="button"
            key={quality}
            aria-pressed={value.quality === quality}
            onClick={(): void => {
              change({ quality });
            }}
          >
            {quality}
          </Button>
        ))}
      </div>
      <small>Presentation increases resolution, glass detail and shadow quality.</small>
      <RenderRange field="exposure" value={value} change={change} />
    </section>
  );
}
