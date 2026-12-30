import type { ReactElement } from 'react';
import { PickField } from '../fields/ChoiceField';
import { grains, lookOf, withCurrent } from './finish-look';
import type { Finish } from './finish-look';
/** A small sample of a surface: its colour and its joints. */
export function Swatch({ name }: { name: string }): ReactElement {
  const { colour, grain } = lookOf(name);
  return (
    <svg className="sel-swatch" viewBox="0 0 24 24" aria-hidden="true">
      <path fill={colour} d="M0 0H24V24H0z" />
      {grain && <path className="sel-joints" d={grains[grain]} />}
    </svg>
  );
}
interface Props {
  label: string;
  value: string;
  finishes: Finish[];
  find?: string;
  /** Takes a finish that is not in the list. */
  custom?: boolean;
  change: (value: string) => string;
}
/** A finish by name and sample. */
export function FinishField({
  value,
  finishes,
  find = 'Find a finish',
  ...field
}: Props): ReactElement {
  return (
    <PickField
      {...field}
      value={value}
      find={find}
      options={withCurrent(finishes, value).map(([id, name]) => ({
        value: id,
        label: name,
        picture: <Swatch name={name} />,
      }))}
    />
  );
}
