import type { ReactElement } from 'react';
import { Button, StatusMessage } from '@house/ui';
import type { AssetRecord } from '@house/project-model';
import type { ScatterSettings } from './scatter-plan';
import type { PlantingActions } from './usePlantingActions';

/** Place one plant (a scatter of one) or scatter the chosen count as a single Undo. */
export function PlantActions({
  asset,
  settings,
  actions,
  disabled,
  reason,
  report,
}: {
  asset: AssetRecord | undefined;
  settings: ScatterSettings;
  actions: PlantingActions;
  disabled: boolean;
  reason: string;
  report: (reason: string) => void;
}): ReactElement {
  return (
    <>
      <Button
        type="button"
        disabled={disabled || !asset}
        onClick={(): void => {
          if (asset) report(actions.scatter(asset, { ...settings, count: 1 }));
        }}
      >
        Place one
      </Button>
      <Button
        type="button"
        disabled={disabled || !asset}
        onClick={(): void => {
          if (asset) report(actions.scatter(asset, settings));
        }}
      >
        Scatter plants
      </Button>
      {reason && <StatusMessage error>{reason}</StatusMessage>}
    </>
  );
}
