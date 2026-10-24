import { useState } from 'react';
import type { ReactElement } from 'react';
import { Input, Label, Textarea, Checkbox, Switch, NativeSelect } from '@house/ui';
import { NumericExample } from './NumericExample';
export function FieldsExample({
  id,
  disabled,
}: {
  id: string;
  disabled: boolean;
}): ReactElement {
  return (
    <fieldset disabled={disabled} className="component-fields">
      {id === 'textarea' ? (
        <TextAreaExample />
      ) : ['checkbox', 'switch'].includes(id) ? (
        <ToggleExample id={id} disabled={disabled} />
      ) : id === 'select' ? (
        <SelectExample />
      ) : ['slider', 'number'].includes(id) ? (
        <NumericExample id={id} disabled={disabled} />
      ) : (
        <TextExample />
      )}
    </fieldset>
  );
}
function TextExample(): ReactElement {
  const [value, setValue] = useState('Courtyard House');
  return (
    <>
      <Label htmlFor="example-name">Project name</Label>
      <Input
        id="example-name"
        value={value}
        onChange={(e): void => {
          setValue(e.target.value);
        }}
      />
      <output aria-live="polite">{value.length} characters</output>
    </>
  );
}
function TextAreaExample(): ReactElement {
  const [value, setValue] = useState('Review the courtyard opening.');
  return (
    <label>
      Review note
      <Textarea
        value={value}
        onChange={(e): void => {
          setValue(e.target.value);
        }}
      />
    </label>
  );
}
function ToggleExample({
  id,
  disabled,
}: {
  id: string;
  disabled: boolean;
}): ReactElement {
  const [checked, setChecked] = useState(true);
  return (
    <>
      <label htmlFor="example-toggle">
        {id === 'switch' ? (
          <Switch
            id="example-toggle"
            disabled={disabled}
            checked={checked}
            onCheckedChange={setChecked}
          />
        ) : (
          <Checkbox
            id="example-toggle"
            disabled={disabled}
            checked={checked}
            onCheckedChange={setChecked}
          />
        )}
        Show dimensions
      </label>
      <output aria-live="polite">
        {checked ? 'Dimensions visible' : 'Dimensions hidden'}
      </output>
    </>
  );
}
function SelectExample(): ReactElement {
  const [value, setValue] = useState('metres');
  return (
    <>
      <label>
        Length units
        <NativeSelect
          value={value}
          onChange={(e): void => {
            setValue(e.target.value);
          }}
        >
          <option>metres</option>
          <option>millimetres</option>
          <option>feet</option>
        </NativeSelect>
      </label>
      <output>{value}</output>
    </>
  );
}
