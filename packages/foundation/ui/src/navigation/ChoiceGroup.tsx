import type { ReactElement } from 'react';
import { Button } from '../primitives/button';
import { Icon } from '@house/ui-icons';
import type { IconName } from '@house/ui-icons';
interface Choice<T> {
  id: T;
  label: string;
  icon?: IconName;
}
interface Props<T> {
  label: string;
  value: T;
  options: Choice<T>[];
  change: (value: T) => void;
  className?: string;
}
export function ChoiceGroup<T extends string>({
  label,
  value,
  options,
  change,
  className,
}: Props<T>): ReactElement {
  return (
    <div
      role="group"
      aria-label={label}
      className={'house-choice-group ' + (className ?? '')}
    >
      {options.map((option) => (
        <Button
          variant={value === option.id ? 'secondary' : 'outline'}
          type="button"
          key={option.id}
          aria-pressed={value === option.id}
          onClick={(): void => {
            change(option.id);
          }}
        >
          {option.icon && <Icon name={option.icon} />}
          {option.label}
        </Button>
      ))}
    </div>
  );
}
