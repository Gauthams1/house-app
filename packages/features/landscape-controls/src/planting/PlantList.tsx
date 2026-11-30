import type { ReactElement } from 'react';
import { Button, CommitNumber, EmptyState } from '@house/ui';
import type { ModelElement } from '@house/project-model';
import type { PlantingActions } from './usePlantingActions';

export function PlantEditor({
  plant,
  actions,
  disabled,
}: {
  plant: ModelElement;
  actions: PlantingActions;
  disabled: boolean;
}): ReactElement {
  return (
    <fieldset disabled={disabled} className="fields landscape-editor">
      <CommitNumber
        label="Plant x (m)"
        value={plant.x}
        identity={plant.id}
        commit={(x): string => actions.move(plant, { x })}
      />
      <CommitNumber
        label="Plant y (m)"
        value={plant.y}
        identity={plant.id}
        commit={(y): string => actions.move(plant, { y })}
      />
      <Button
        type="button"
        onClick={(): void => {
          actions.remove(plant);
        }}
      >
        Remove {plant.name}
      </Button>
    </fieldset>
  );
}

/** Placed plants; picking one selects it so it can be moved or removed. */
export function PlantList({
  plants,
  selectedId,
  select,
}: {
  plants: ModelElement[];
  selectedId: string | undefined;
  select: (id: string) => void;
}): ReactElement {
  if (plants.length === 0) return <EmptyState>No plants placed yet.</EmptyState>;
  return (
    <ul className="landscape-list" aria-label="Placed plants">
      {plants.map((plant): ReactElement => (
        <li key={plant.id}>
          <Button
            type="button"
            aria-pressed={plant.id === selectedId}
            onClick={(): void => {
              select(plant.id);
            }}
          >
            {plant.name} · {plant.id} ({plant.x.toFixed(1)}, {plant.y.toFixed(1)})
          </Button>
        </li>
      ))}
    </ul>
  );
}
