import type { ReactElement } from 'react';
import { useBuildingCommand, usePreferences } from '@house/editor-react';
import { plotRanges } from '@house/editor-state';
import type { PlotField } from '@house/editor-state';
import type { Building } from '@house/project-model';
import { MeasureField } from './MeasureField';
/** North is up on the drawing, so the front of the plot is its north side. */
const setbacks: [PlotField, string][] = [
  ['front', 'North'],
  ['right', 'East'],
  ['rear', 'South'],
  ['left', 'West'],
];
const turn = { why: 'Enter', lo: 0, hi: 360 };
/** How large the plot is, and how far the house stays from its edges. */
export function PlotFields({ building }: { building: Building }): ReactElement {
  const { units } = usePreferences();
  const command = useBuildingCommand();
  const { plot } = building;
  const ranges = plotRanges(building);
  const field = (key: PlotField, label: string, bare = false): ReactElement => (
    <MeasureField
      key={key}
      label={label}
      value={plot[key]}
      range={ranges[key]}
      set={(value) => command({ type: 'plot', plot: { ...plot, [key]: value } }, true)}
      bare={bare}
    />
  );
  return (
    <>
      <div className="build-pair">
        {field('width', 'Plot width')}
        {field('depth', 'Plot depth')}
      </div>
      <fieldset className="build-setbacks">
        <legend>Setbacks ({units})</legend>
        <div>{setbacks.map(([key, label]) => field(key, label, true))}</div>
      </fieldset>
      <div className="build-pair">
        <MeasureField
          label="North angle"
          value={plot.north}
          range={turn}
          set={(north) => command({ type: 'plot', plot: { ...plot, north } }, true)}
          angle
        />
      </div>
    </>
  );
}
