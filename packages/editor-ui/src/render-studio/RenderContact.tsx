import { Checkbox } from '@house/ui';
import type { ReactElement } from 'react';
import type { RenderSettings } from '@house/project-model';
export function RenderContact({
  value,
  change,
  blocked,
}: {
  value: RenderSettings;
  change: (patch: Partial<RenderSettings>) => void;
  blocked: boolean;
}): ReactElement {
  return (
    <section>
      <h3>Contact shadows</h3>
      <label className="render-check">
        <Checkbox
          checked={value.contact}
          disabled={blocked}
          onCheckedChange={(e): void => {
            change({ contact: e });
          }}
        />
        Contact shadows
      </label>
      <small>
        {blocked
          ? 'Unavailable in Edit quality and clipped views; preference retained.'
          : 'Adds grounding at surface intersections.'}
      </small>
    </section>
  );
}
