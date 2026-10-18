import { Input, stagedFieldKey } from '@house/ui';
import { SpatialElementDetails } from '../registry/SpatialElementDetails';
import { projectFileSchema, changedElements } from '@house/project-model';
import { useWorkspace } from '@house/editor-react';
import { usePreferences } from '@house/editor-react';
import { useState } from 'react';
import type { ReactElement } from 'react';
import { elementChanged, validElement } from '@house/editor-state';
import type { Element } from '@house/editor-state';
import { useEditorDispatch } from '@house/editor-react';
import { FinishField } from '../finishes/FinishField';
import { NumericFields } from '../common/NumericFields';
interface Props {
  element: Element;
}
export function InstanceFields({ element }: Props): ReactElement {
  const state = useWorkspace();
  const elements = state.elements;
  const readOnly = usePreferences().role === 'reviewer';
  const [error, setError] = useState('');
  const dispatch = useEditorDispatch();
  function commit(next: Element): void {
    if (
      !validElement(next) ||
      !projectFileSchema.safeParse({
        version: 1,
        name: 'Edit',
        building: state.building,
        elements: changedElements(elements, next),
      }).success
    ) {
      setError(editError(next));
      return;
    }
    setError('');
    dispatch(elementChanged(next));
  }
  return (
    <fieldset className="fields" disabled={readOnly}>
      <label>
        Name
        <Input
          id="instance-name"
          key={element.name}
          defaultValue={element.name}
          maxLength={120}
          onKeyDown={(event): void => {
            stagedFieldKey(event, element.name);
          }}
          onBlur={(event): void => {
            if (event.target.value !== element.name)
              commit({ ...element, name: event.target.value });
          }}
        />
      </label>
      <NumericFields element={element} commit={commit} />
      <FinishField element={element} commit={commit} />
      <SpatialElementDetails element={element} />
      {error && <p role="alert">{error}</p>}
      <small>Changes commit on leaving a field. Undo restores the previous value.</small>
    </fieldset>
  );
}

function editError(e: Element): string {
  if (e.wallBindings)
    return 'Edit the independent boundary walls to resize or move this space. All four boundaries must remain a valid rectangle.';
  if (e.architecture?.type === 'wall')
    return 'Move the wall perpendicular to its baseline. Keep all adjacent spaces positive and openings within the wall. Rotation and independent length changes require a topology operation.';
  if (e.kind === 'void')
    return 'The slab void must stay strictly inside its host room on the same floor. Dimensions must be finite and positive.';
  if (e.kind === 'component')
    return 'Use positive dimensions up to 200 m and keep the component inside the plot.';
  return 'Enter a name and finite positive dimensions. Keep rooms inside the house, openings on their walls and floor links valid.';
}
