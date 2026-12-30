import type { ReactElement } from 'react';
import { useWorkspace } from '@house/editor-react';
import { ChoiceGroup, Problem } from '@house/ui';
import { useAttempt } from './useAttempt';
interface Props<T extends string> {
  label: string;
  value: T | undefined;
  options: { id: T; label: string }[];
  /** Uses the choice. Returns why it could not, or an empty string. */
  change: (value: T) => string;
}
/** Two or three choices, all in sight. */
export function Choice<T extends string>({
  label,
  value,
  options,
  change,
}: Props<T>): ReactElement {
  const { readOnly } = useWorkspace();
  const { problem, attempt } = useAttempt();
  return (
    <fieldset className="build-choice" disabled={readOnly}>
      <span aria-hidden="true">{label}</span>
      <ChoiceGroup<string>
        label={label}
        value={value ?? ''}
        options={options}
        change={(id): void => {
          const next = options.find((option) => option.id === id);
          if (next && next.id !== value) attempt(() => change(next.id));
        }}
      />
      <Problem text={problem} />
    </fieldset>
  );
}
