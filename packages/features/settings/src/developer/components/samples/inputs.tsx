import { useId, useState } from 'react';
import type { ReactElement } from 'react';
import {
  Checkbox,
  CommitNumber,
  FloorSelect,
  Input,
  Label,
  NativeSelect,
  Slider,
  Switch,
  Textarea,
} from '@house/ui';
import { SearchField } from '../../../fields/Filters';
import type { Family, SampleProps } from '../family';
const fields = [
  ['Default', {}],
  ['Read only', { readOnly: true }],
  ['Disabled', { disabled: true }],
  ['Invalid', { 'aria-invalid': true }],
] as const;
function Fields(): ReactElement {
  const id = useId();
  const [height, setHeight] = useState(3.2);
  return (
    <>
      {fields.map(([label, state]) => (
        <div className="settings-field" key={label}>
          <Label htmlFor={id + label}>{label}</Label>
          <Input id={id + label} defaultValue="5.00" {...state} />
        </div>
      ))}
      <CommitNumber
        label="Wall height (m), 2 to 6"
        value={height}
        commit={(next): string => {
          if (next < 2 || next > 6) return 'Enter 2 to 6 m.';
          setHeight(next);
          return '';
        }}
      />
    </>
  );
}
function TextAreas(): ReactElement {
  return (
    <>
      <Textarea aria-label="Note" defaultValue="Check the door." />
      <Textarea aria-label="Read only note" readOnly value="Read only" />
      <Textarea aria-label="Disabled note" disabled value="Disabled" />
    </>
  );
}
function Search(): ReactElement {
  const [text, setText] = useState('Sofa');
  return <SearchField label="Find" value={text} change={setText} />;
}
const levels = [
  { id: 'G', name: 'Ground', elevation: 0 },
  { id: 'L1', name: 'First floor', elevation: 3.2 },
];
function SelectMenus(): ReactElement {
  const [floor, setFloor] = useState('G');
  return (
    <>
      <NativeSelect aria-label="Sheet size">
        <option>A3</option>
        <option>A4</option>
      </NativeSelect>
      <NativeSelect aria-label="Disabled menu" disabled>
        <option>Disabled</option>
      </NativeSelect>
      <FloorSelect label="Floor" levels={levels} value={floor} change={setFloor} />
    </>
  );
}
function Checkboxes({ disabled }: SampleProps): ReactElement {
  const id = useId();
  return (
    <>
      <label className="settings-check">
        <Checkbox defaultChecked disabled={disabled} />
        Names
      </label>
      <label className="settings-check">
        <Checkbox disabled={disabled} />
        Grid
      </label>
      <label className="settings-check">
        <Checkbox defaultChecked disabled />
        Dimensions
      </label>
      <div className="settings-check">
        <Switch id={id} defaultChecked disabled={disabled} />
        <Label htmlFor={id}>Autosave</Label>
      </div>
    </>
  );
}
function Sliders({ disabled, act }: SampleProps): ReactElement {
  return (
    <>
      <Slider
        aria-label="Zoom"
        defaultValue={[60]}
        disabled={disabled}
        onValueChange={act}
      />
      <Slider aria-label="Disabled slider" defaultValue={[30]} disabled />
    </>
  );
}
export const inputs: Family[] = [
  { name: 'Fields', parts: 'Input, Label, CommitNumber', Sample: Fields },
  { name: 'Text areas', parts: 'Textarea', Sample: TextAreas },
  { name: 'Search', parts: 'Input, Icon', Sample: Search },
  { name: 'Select menus', parts: 'NativeSelect, FloorSelect', Sample: SelectMenus },
  { name: 'Checkboxes', parts: 'Checkbox, Switch', Sample: Checkboxes },
  { name: 'Sliders', parts: 'Slider', Sample: Sliders },
];
