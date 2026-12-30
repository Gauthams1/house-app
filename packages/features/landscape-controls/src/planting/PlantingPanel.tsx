import { useState } from 'react';
import type { ReactElement } from 'react';
import { pickUp, sizeText, usePreferences, useWorkspace } from '@house/editor-react';
import { shortAssetName } from '@house/editor-state';
import type { AssetRecord } from '@house/editor-state';
import { Button, Disclosure, PickList, StatusMessage } from '@house/ui';
import { ScatterFields } from './ScatterFields';
import { species } from './plants';
import { defaultScatter } from './scatter-plan';
import type { ScatterSettings } from './scatter-plan';
import { useScatter } from './useScatter';
import type { Scattered } from './useScatter';

/** Planting: one plant set down by hand, or many spread over the plot. */
export function PlantingPanel(): ReactElement | null {
  const { building, readOnly } = useWorkspace();
  const [plant, setPlant] = useState(species[0]);
  const [settings, update] = useState(defaultScatter);
  if (!building || !plant) return null;
  return (
    <Disclosure className="build-fold" summary="Planting">
      <div className="build-group">
        <PlantField plant={plant} choose={setPlant} />
        <ScatterFields building={building} settings={settings} update={update} />
        <p className="build-say">
          Spreads them over free ground on the plot, clear of the house, paths and each
          other.
        </p>
        <PlantActions plant={plant} settings={settings} disabled={readOnly} />
      </div>
    </Disclosure>
  );
}
interface FieldProps {
  plant: AssetRecord;
  choose: (plant: AssetRecord | undefined) => void;
}
function PlantField({ plant, choose }: FieldProps): ReactElement {
  const { readOnly } = useWorkspace();
  const preferences = usePreferences();
  const options = species.map((entry) => ({
    value: entry.id,
    label: shortAssetName(entry.name),
    note: sizeText(entry, preferences),
  }));
  return (
    <fieldset disabled={readOnly}>
      <PickList
        label="Plant"
        value={plant.id}
        options={options}
        find="Find a plant"
        change={(id): void => {
          choose(species.find((entry): boolean => entry.id === id));
        }}
      />
    </fieldset>
  );
}
interface ActionsProps {
  plant: AssetRecord;
  settings: ScatterSettings;
  disabled: boolean;
}
function PlantActions({ plant, settings, disabled }: ActionsProps): ReactElement {
  const scatter = useScatter();
  const [said, say] = useState<Scattered>();
  return (
    <>
      <div className="build-actions">
        <Button
          variant="secondary"
          disabled={disabled}
          onClick={(): void => {
            say(scatter(plant, settings));
          }}
        >
          Add plants
        </Button>
        <Button
          variant="secondary"
          disabled={disabled}
          onClick={(): void => {
            say(undefined);
            const { id, width, depth } = plant;
            pickUp({ tool: 'asset', item: id, width, depth });
          }}
        >
          Place one
        </Button>
      </div>
      {said && <StatusMessage error={said.refused}>{said.text}</StatusMessage>}
    </>
  );
}
