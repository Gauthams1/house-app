import type { ReactElement } from 'react';
import type { Element } from '@house/editor-state';
import { ComponentFields } from './ComponentFields';
import { VoidHostField } from './VoidHostField';
import { useBuildingCommand, useWorkspace } from '@house/editor-react';
import { CommitNumber, Input } from '@house/ui';
export function ArchitectureFields({ element: e }: { element: Element }): ReactElement {
  const command = useBuildingCommand();
  const state = useWorkspace();
  const a = e.architecture;
  const update = (next: Element, inline = false): string =>
    command({ type: 'element', element: next }, inline);
  return (
    <fieldset disabled={state.readOnly} className="fields">
      <h3>{a ? 'Architecture' : 'Slab opening'}</h3>
      {a ? <ComponentFields element={e} /> : <VoidHostField element={e} />}
      <CommitNumber
        label="Height / thickness (m)"
        value={e.height ?? 0.2}
        commit={(height): string => update({ ...e, height }, true)}
      />
      <label>
        Component material
        <Input
          key={e.material}
          defaultValue={e.material}
          onBlur={(ev): void => {
            update({ ...e, material: ev.target.value });
          }}
        />
      </label>
    </fieldset>
  );
}
