import { Slider } from '@house/ui';
import type { ReactElement } from 'react';
import type { RenderSettings } from '@house/project-model';
export const ranges = {
  exposure: ['Exposure', -2, 2, 0.1, 'EV'],
  environment: ['Environment strength', 0, 2, 0.05, ''],
  rotation: ['Environment rotation', 0, 360, 1, '°'],
  sun: ['Sun strength', 0, 5, 0.1, ''],
  azimuth: ['Sun azimuth', 0, 360, 1, '°'],
  elevation: ['Sun elevation', 5, 85, 1, '°'],
  fov: ['Camera FOV', 25, 75, 1, '°'],
  texture: ['Surface texture scale', 0.25, 4, 0.05, '×'],
} as const;
export type RangeKey = keyof typeof ranges;
export function RenderRange({
  field,
  value,
  change,
}: {
  field: RangeKey;
  value: RenderSettings;
  change: (patch: Partial<RenderSettings>) => void;
}): ReactElement {
  const [label, min, max, step, unit] = ranges[field];
  return (
    <label className="render-range" htmlFor={'render-' + field}>
      <span>
        {label}
        <output>
          {value[field].toFixed(step < 1 ? 2 : 0)} {unit}
        </output>
      </span>
      <Slider
        aria-label={label}
        id={'render-' + field}
        min={min}
        max={max}
        step={step}
        value={[value[field]]}
        onValueChange={(next): void => {
          change({ [field]: typeof next === 'number' ? next : next[0] });
        }}
      />
    </label>
  );
}
