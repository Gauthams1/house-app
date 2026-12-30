import { Slider } from '@house/ui';
import type { ReactElement } from 'react';
import type { RenderSettings } from '@house/project-model';
const ranges = {
  exposure: { label: 'Exposure', min: -2, max: 2, step: 0.1, digits: 1, unit: ' EV' },
  environment: {
    label: 'Sky brightness',
    min: 0,
    max: 2,
    step: 0.05,
    digits: 2,
    unit: '',
  },
  rotation: { label: 'Sky rotation', min: 0, max: 360, step: 1, digits: 0, unit: '°' },
  sun: { label: 'Sun brightness', min: 0, max: 5, step: 0.1, digits: 1, unit: '' },
  azimuth: { label: 'Sun azimuth', min: 0, max: 360, step: 1, digits: 0, unit: '°' },
  elevation: { label: 'Sun altitude', min: 5, max: 85, step: 1, digits: 0, unit: '°' },
  fov: { label: 'Field of view', min: 25, max: 75, step: 1, digits: 0, unit: '°' },
  texture: {
    label: 'Texture scale',
    min: 0.25,
    max: 4,
    step: 0.05,
    digits: 2,
    unit: '×',
  },
};
export type RangeKey = keyof typeof ranges;
export interface RangeProps {
  value: RenderSettings;
  /** Changes the picture while the slider moves. */
  show: (patch: Partial<RenderSettings>) => void;
  /** Keeps the value once the slider rests. */
  keep: (patch: Partial<RenderSettings>) => void;
}
const first = (next: number | readonly number[]): number =>
  typeof next === 'number' ? next : (next[0] ?? 0);
export function RenderRange({
  field,
  value,
  show,
  keep,
  disabled = false,
}: RangeProps & { field: RangeKey; disabled?: boolean }): ReactElement {
  const { label, min, max, step, digits, unit } = ranges[field];
  return (
    <div className="render-range">
      <span id={'render-' + field}>{label}</span>
      <output>
        {value[field].toFixed(digits).replace('-', '−')}
        {unit}
      </output>
      <Slider
        aria-labelledby={'render-' + field}
        min={min}
        max={max}
        step={step}
        disabled={disabled}
        value={[value[field]]}
        onValueChange={(next): void => {
          show({ [field]: first(next) });
        }}
        onValueCommitted={(next): void => {
          keep({ [field]: first(next) });
        }}
      />
    </div>
  );
}
