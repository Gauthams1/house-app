import { NativeSelect, Button } from '@house/ui';
import { useState } from 'react';
import type { ReactElement } from 'react';
import type { ModelElement } from '@house/project-model';
import { componentTypes, architecturalDraft, slabVoidDraft } from '@house/project-model';
import { useWorkspace, useBuildingCommand, useEditorStore } from '@house/editor-react';
export function ArchitecturalControls({
  selected,
  select,
}: {
  selected: ModelElement | undefined;
  select: (id: string) => void;
}): ReactElement {
  const state = useWorkspace();
  const [type, setType] = useState<(typeof componentTypes)[number]>('canopy');
  const add = useArchitectureAdd({ selected, select, type });
  return (
    <section>
      <h3>Architectural elements</h3>
      <label>
        Element type
        <NativeSelect
          value={type}
          onChange={(e): void => {
            const next = componentTypes.find((t): boolean => t === e.target.value);
            if (next) setType(next);
          }}
        >
          {componentTypes.map((t): ReactElement => (
            <option key={t}>{t}</option>
          ))}
        </NativeSelect>
      </label>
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
  type: (typeof componentTypes)[number];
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
