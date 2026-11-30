import { useState } from 'react';
import type { ReactElement } from 'react';
import { useWorkspace } from '@house/editor-react';
import type { ModelElement } from '@house/project-model';
import { Disclosure, EmptyState, NativeSelect } from '@house/ui';
import { PlantActions } from './PlantActions';
import { PlantEditor, PlantList } from './PlantList';
import { ScatterForm } from './ScatterForm';
import { plantsIn, species } from './plants';
import { defaultScatter } from './scatter-plan';
import { usePlantingActions } from './usePlantingActions';

/** Planting: choose a species, place or scatter plants, move or remove the selected one. */
export function PlantingPanel({
  selected,
  select,
}: {
  selected: ModelElement | undefined;
  select: (id: string) => void;
}): ReactElement {
  const { building, elements, readOnly } = useWorkspace();
  const actions = usePlantingActions();
  const [speciesId, setSpeciesId] = useState(species[0]?.id ?? '');
  const [settings, update] = useState(defaultScatter);
  const [reason, setReason] = useState('');
  const plants = plantsIn(elements);
  const plant = plants.find((entry): boolean => entry.id === selected?.id);
  if (!building) return <EmptyState>Set up the building to add plants.</EmptyState>;
  return (
    <Disclosure summary={<> Planting </>} className="landscape-controls">
      <label>
        Species
        <NativeSelect
          value={speciesId}
          onChange={(e): void => {
            setSpeciesId(e.target.value);
          }}
        >
          {species.map((entry): ReactElement => (
            <option key={entry.id} value={entry.id}>
              {entry.name}
            </option>
          ))}
        </NativeSelect>
      </label>
      <ScatterForm settings={settings} update={update} />
      <PlantActions
        asset={species.find((entry): boolean => entry.id === speciesId)}
        settings={settings}
        actions={actions}
        disabled={readOnly}
        reason={reason}
        report={setReason}
      />
      <h4>Placed plants ({plants.length})</h4>
      <PlantList plants={plants} selectedId={plant?.id} select={select} />
      {plant && <PlantEditor plant={plant} actions={actions} disabled={readOnly} />}
    </Disclosure>
  );
}
