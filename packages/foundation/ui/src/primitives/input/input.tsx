import type { ReactElement } from 'react';
import * as React from 'react';
import { Input as InputPrimitive } from '@base-ui/react/input';
import { cn } from '../../lib/cn';
import { field } from '../surfaces';

function Input({
  className,
  type,
  ...props
}: React.ComponentProps<'input'>): ReactElement {
  return (
    <InputPrimitive
      type={type}
      data-slot="input"
      className={cn('h-8 w-full min-w-0 px-[9px]', field, className)}
      {...props}
    />
  );
}
export { Input };
