import { NativeSelect, Button } from '@house/ui';
import { useState } from 'react';
import type { ReactElement } from 'react';
import type { ModelElement } from '@house/project-model';
import { componentTypes, architecturalDraft, slabVoidDraft } from '@house/project-model';
import { useWorkspace, useBuildingCommand, useEditorStore } from '@house/editor-react';
type ComponentType = (typeof componentTypes)[number];
const componentLabels: Record<ComponentType, string> = {
  wall: 'Wall',
  roof: 'Roof',
  slab: 'Slab',
  canopy: 'Canopy',
  balcony: 'Balcony',
  column: 'Column',
  parapet: 'Parapet',
  railing: 'Railing',
  screen: 'Screen',
  solar: 'Solar panels',
  boundary: 'Boundary wall',
  gate: 'Gate',
  path: 'Path',
  lawn: 'Lawn',
  planting: 'Planting',
  light: 'Light',
  apron: 'Apron',
  retaining: 'Retaining wall',
};
function ElementType({
  type,
  change,
}: {
  type: ComponentType;
  change: (type: ComponentType) => void;
}): ReactElement {
  return (
    <label>
      Element type
      <NativeSelect
        value={type}
        onChange={(e): void => {
          const next = componentTypes.find((t): boolean => t === e.target.value);
          if (next) change(next);
        }}
      >
        {componentTypes.map((t): ReactElement => (
          <option key={t} value={t}>
            {componentLabels[t]}
          </option>
        ))}
      </NativeSelect>
    </label>
  );
}
export function ArchitecturalControls({
  selected,
  select,
}: {
  selected: ModelElement | undefined;
  select: (id: string) => void;
}): ReactElement {
  const state = useWorkspace();
  const [type, setType] = useState<ComponentType>('canopy');
  const add = useArchitectureAdd({ selected, select, type });
  return (
    <section>
      <h3>Architectural elements</h3>
      <ElementType type={type} change={setType} />
      <Button
        type="button"
        disabled={state.readOnly || !state.building}
        onClick={(): void => {
          add(false);
        }}
      >
        Add architectural element
      </Button>
      <h3>Room-hosted slab void</h3>
      <p>Select a room to subtract a void from its floor slab.</p>
      <Button
        type="button"
        disabled={state.readOnly || selected?.kind !== 'room'}
        onClick={(): void => {
          add(true);
        }}
      >
        Add slab void
      </Button>
    </section>
  );
}

function useArchitectureAdd({
  selected,
  select,
  type,
}: {
  selected: ModelElement | undefined;
  select: (id: string) => void;
  type: ComponentType;
}): (voidOnly: boolean) => void {
  const state = useWorkspace();
  const command = useBuildingCommand();
  const store = useEditorStore();
  return (voidOnly: boolean): void => {
    const f = state.building?.footprint;
    if (!f || (voidOnly && selected?.kind !== 'room')) return;
    const element =
      voidOnly && selected
        ? slabVoidDraft(state.elements, selected)
        : architecturalDraft(state.elements, state.activeLevel, type, { x: f.x, y: f.y });
    command({ type: 'insert', element });
    if (store.getState().workspace.elements.some((e): boolean => e.id === element.id))
      select(element.id);
  };
}
