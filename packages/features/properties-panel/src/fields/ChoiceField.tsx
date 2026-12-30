import type { ReactElement } from 'react';
import { ChoiceGroup, PickList, Problem } from '@house/ui';
import type { PickOption } from '@house/ui';
import { useAttempt, useSelected } from '../edit/SelectedElement';
import { Reading } from './Section';
interface Props<T extends string> {
  label: string;
  value: T | undefined;
  options: { id: T; label: string }[];
  /** Returns why the choice was refused, or nothing. */
  change: (value: T) => string;
}
/** Two to four choices, all in sight. */
export function Segments<T extends string>({
  label,
  value,
  options,
  change,
}: Props<T>): ReactElement {
  const { readOnly } = useSelected();
  const { problem, attempt } = useAttempt();
  const chosen = options.find((option): boolean => option.id === value);
  if (readOnly) return <Reading label={label} value={chosen?.label ?? 'Not set'} />;
  return (
    <div className="sel-wide sel-choice">
      <span aria-hidden="true">{label}</span>
      <ChoiceGroup<string>
        label={label}
        value={value ?? ''}
        options={options}
        change={(id): void => {
          const next = options.find((option): boolean => option.id === id);
          if (next) attempt(() => (next.id === value ? '' : change(next.id)));
        }}
      />
      <Problem text={problem} />
    </div>
  );
}
interface PickProps {
  label: string;
  value: string;
  options: PickOption[];
  find: string;
  placeholder?: string;
  custom?: boolean;
  change: (value: string) => string;
}
/** One of many, chosen from a list that can be searched. */
export function PickField({ change, ...list }: PickProps): ReactElement {
  const { readOnly } = useSelected();
  const { problem, attempt } = useAttempt();
  const chosen = list.options.find((option): boolean => option.value === list.value);
  if (readOnly) {
    const text = chosen?.label ?? list.placeholder ?? 'Not set';
    return (
      <Reading wide label={list.label} value={<Pictured of={chosen}>{text}</Pictured>} />
    );
  }
  return (
    <div className="sel-wide">
      <PickList
        {...list}
        change={(value): void => {
          attempt(() => (value === list.value ? '' : change(value)));
        }}
      />
      <Problem text={problem} />
    </div>
  );
}
function Pictured({
  of: option,
  children,
}: {
  of: PickOption | undefined;
  children: string;
}): ReactElement {
  return (
    <span className="sel-pictured">
      {option?.picture}
      <span>{children}</span>
    </span>
  );
}
