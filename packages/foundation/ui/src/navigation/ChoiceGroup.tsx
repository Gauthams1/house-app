import type { ReactElement } from 'react';
import { Button } from '../primitives/button';
import { cn } from '../lib/cn';
import { Icon } from '@house/ui-icons';
import type { IconName } from '@house/ui-icons';
interface Choice<T> {
  id: T;
  label: string;
  icon?: IconName;
  title?: string;
  disabled?: boolean;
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
    <div role="group" aria-label={label} className={cn('house-choice-group', className)}>
      {options.map((option) => (
        <Button
          type="button"
          key={option.id}
          aria-pressed={value === option.id}
          title={option.title}
          disabled={option.disabled}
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
