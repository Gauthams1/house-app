import type { ReactElement } from 'react';
import * as React from 'react';
import { cn } from '../../lib/cn';
import { field } from '../surfaces';

function Textarea({
  className,
  ...props
}: React.ComponentProps<'textarea'>): ReactElement {
  return (
    <textarea
      data-slot="textarea"
      className={cn(
        'field-sizing-content min-h-18 w-full resize-y px-[9px] py-[7px]',
        field,
        className,
      )}
      {...props}
    />
  );
}
export { Textarea };
