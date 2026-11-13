import { Input, stagedFieldKey } from '@house/ui';
import { SpatialElementDetails } from '../registry/SpatialElementDetails';
import { useWorkspace } from '@house/editor-react';
import { usePreferences, lengthLabel } from '@house/editor-react';
import { useState } from 'react';
import type { ReactElement } from 'react';
import { elementChanged } from '@house/editor-state';
import type { Element } from '@house/editor-state';
import { useEditorDispatch } from '@house/editor-react';
import { FinishField } from '../finishes/FinishField';
import { NumericFields } from '../common/NumericFields';
import { elementEditReason } from '../common/element-edit-reason';
interface Props {
  element: Element;
}
export function InstanceFields({ element }: Props): ReactElement {
  const state = useWorkspace();
  const preferences = usePreferences();
  const readOnly = preferences.role === 'reviewer';
  const [error, setError] = useState('');
  const dispatch = useEditorDispatch();
  function commit(next: Element): string {
    const reason = elementEditReason(next, state.elements, state.building, (metres) =>
      lengthLabel(metres, preferences),
    );
    if (!reason) dispatch(elementChanged(next));
    return reason;
  }
  function commitText(next: Element): void {
    setError(commit(next));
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
          aria-describedby={error ? 'instance-error' : undefined}
          onBlur={(event): void => {
            if (event.target.value === element.name) return;
            const reason = commit({ ...element, name: event.target.value });
            setError(reason);
            if (reason) event.target.value = element.name;
          }}
        />
      </label>
      <NumericFields element={element} commit={commit} />
      <FinishField element={element} commit={commitText} />
      <SpatialElementDetails element={element} />
      {error && (
        <p role="alert" id="instance-error">
          {error}
        </p>
      )}
      <small>Changes commit on leaving a field. Undo restores the previous value.</small>
    </fieldset>
  );
}
