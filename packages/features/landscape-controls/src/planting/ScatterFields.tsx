import type { ReactElement } from 'react';
import {
  countEntry,
  measureEntry,
  usePreferences,
  useWorkspace,
} from '@house/editor-react';
import type { StagedEntry } from '@house/editor-react';
import type { Building } from '@house/project-model';
import { NativeSelect, StagedField } from '@house/ui';
import type { Rect } from '../scatter/scatter';
import { MAX_BATCH_PLANTS } from './plants';
import type { ScatterSettings } from './scatter-plan';
interface Props {
  building: Building;
  settings: ScatterSettings;
  update: (next: ScatterSettings) => void;
}
/** Widest gap that can be asked for between two plants, in metres. */
const WIDEST = 20;
/** How many plants, how far apart, and where. */
export function ScatterFields({ building, settings, update }: Props): ReactElement {
  const preferences = usePreferences();
  const { readOnly } = useWorkspace();
  const { count, gap, area } = settings;
  const take = (change: Partial<ScatterSettings>): string => {
    update({ ...settings, ...change });
    return '';
  };
  const amount = countEntry({
    ...{ value: count, lo: 1, hi: MAX_BATCH_PLANTS },
    set: (value) => take({ count: value }),
  });
  const between = measureEntry(
    {
      ...{ value: gap, range: { why: 'Enter', lo: 0, hi: WIDEST } },
      set: (value) => take({ gap: value }),
    },
    preferences,
  );
  const { width, depth } = building.plot;
  return (
    <>
      <div className="build-pair">
        <StagedField label="How many" readOnly={readOnly} {...amount} />
        <StagedField label="Space between" readOnly={readOnly} {...between} />
      </div>
      <label className="build-field">
        Where
        <NativeSelect
          value={area ? 'part' : 'plot'}
          disabled={readOnly}
          onChange={(e): void => {
            const part = { x: 0, y: 0, width: width / 2, depth: depth / 2 };
            take({ area: e.target.value === 'part' ? part : undefined });
          }}
        >
          <option value="plot">All over the plot</option>
          <option value="part">In a part of the plot</option>
        </NativeSelect>
      </label>
      {area && <AreaFields area={area} plot={{ width, depth }} take={take} />}
    </>
  );
}
interface AreaProps {
  area: Rect;
  plot: { width: number; depth: number };
  take: (change: Partial<ScatterSettings>) => string;
}
const sides: [key: keyof Rect, label: string][] = [
  ['x', 'From the west'],
  ['y', 'From the north'],
  ['width', 'Width'],
  ['depth', 'Depth'],
];
function AreaFields({ area, plot, take }: AreaProps): ReactElement {
  const preferences = usePreferences();
  const { readOnly } = useWorkspace();
  const entry = (key: keyof Rect): StagedEntry => {
    const most = key === 'x' || key === 'width' ? plot.width : plot.depth;
    const range = { why: 'On this plot it can be', lo: 0, hi: most };
    const set = (value: number): string => take({ area: { ...area, [key]: value } });
    return measureEntry({ value: area[key], range, set }, preferences);
  };
  return (
    <div className="build-pair">
      {sides.map(([key, label]) => (
        <StagedField key={key} label={label} readOnly={readOnly} {...entry(key)} />
      ))}
    </div>
  );
}
