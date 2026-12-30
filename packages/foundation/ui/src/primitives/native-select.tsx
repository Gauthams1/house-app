import type { ComponentProps, ReactElement } from 'react';
import { cn } from '../lib/cn';
import { field } from './surfaces';
export function NativeSelect({
  className,
  ...props
}: ComponentProps<'select'>): ReactElement {
  return (
    <select
      data-slot="native-select"
      className={cn(
        'h-8 min-w-0 cursor-pointer appearance-none pr-[26px] pl-[9px] text-ellipsis',
        field,
        className,
      )}
      {...props}
    />
  );
}
