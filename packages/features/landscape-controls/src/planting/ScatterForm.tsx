import type { ReactElement } from 'react';
import { CommitNumber, NativeSelect } from '@house/ui';
import type { ScatterSettings } from './scatter-plan';
import { MAX_BATCH_PLANTS } from './plants';

type Update = (next: ScatterSettings) => void;

function Field({
  label,
  value,
  step,
  set,
}: {
  label: string;
  value: number;
  step?: string;
  set: (n: number) => void;
}): ReactElement {
  return (
    <CommitNumber
      label={label}
      value={value}
      {...(step ? { step } : {})}
      commit={(n): string => {
        set(n);
        return '';
      }}
    />
  );
}

function AreaFields({
  settings,
  update,
}: {
  settings: ScatterSettings;
  update: Update;
}): ReactElement | null {
  if (settings.mode !== 'area') return null;
  const { area } = settings;
  const set =
    (key: keyof typeof area) =>
    (n: number): void => {
      update({ ...settings, area: { ...area, [key]: n } });
    };
  return (
    <>
      <Field label="Area x (m)" value={area.x} set={set('x')} />
      <Field label="Area y (m)" value={area.y} set={set('y')} />
      <Field label="Area width (m)" value={area.width} set={set('width')} />
      <Field label="Area depth (m)" value={area.depth} set={set('depth')} />
    </>
  );
}

/** Scatter settings; the model rejects anything outside the plot. */
export function ScatterForm({
  settings,
  update,
}: {
  settings: ScatterSettings;
  update: Update;
}): ReactElement {
  return (
    <div className="fields">
      <label>
        Scatter region
        <NativeSelect
          value={settings.mode}
          onChange={(e): void => {
            update({ ...settings, mode: e.target.value === 'area' ? 'area' : 'plot' });
          }}
        >
          <option value="plot">Plot minus building</option>
          <option value="area">Chosen rectangle</option>
        </NativeSelect>
      </label>
      <AreaFields settings={settings} update={update} />
      <Field
        label={`Count (max ${String(MAX_BATCH_PLANTS)})`}
        value={settings.count}
        step="1"
        set={(count): void => {
          update({ ...settings, count });
        }}
      />
      <Field
        label="Minimum spacing (m)"
        value={settings.spacing}
        set={(spacing): void => {
          update({ ...settings, spacing });
        }}
      />
      <Field
        label="Seed"
        value={settings.seed}
        step="1"
        set={(seed): void => {
          update({ ...settings, seed });
        }}
      />
    </div>
  );
}
