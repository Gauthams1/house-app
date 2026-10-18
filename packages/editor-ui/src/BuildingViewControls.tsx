import { NativeSelect } from '@house/ui';
import type { ReactElement } from 'react';
export type BuildingView =
  | 'active'
  | 'stacked'
  | 'interior'
  | 'exterior'
  | 'cutaway'
  | 'roof'
  | 'site'
  | 'section';
export function BuildingViewControls({
  value,
  change,
}: {
  value: BuildingView;
  change: (value: BuildingView) => void;
}): ReactElement {
  return (
    <label className="building-view-control">
      Building view
      <NativeSelect
        value={value}
        onChange={(e): void => {
          const mode = views.find((v): boolean => v === e.target.value);
          if (mode) change(mode);
        }}
      >
        {views.map((mode): ReactElement => (
          <option key={mode} value={mode}>
            {viewLabels[mode]}
          </option>
        ))}
      </NativeSelect>
    </label>
  );
}
const views: BuildingView[] = [
  'active',
  'stacked',
  'interior',
  'exterior',
  'cutaway',
  'roof',
  'site',
  'section',
];

const viewLabels: Record<BuildingView, string> = {
  roof: 'Roof and solar',
  site: 'Site and landscape',
  section: 'North–south section',
  active: 'Selected floor',
  stacked: 'Whole house',
  interior: 'Floor interior',
  exterior: 'Exterior',
  cutaway: 'Cutaway',
};
