import type { ReactElement } from 'react';
import * as React from 'react';
import { cn } from '../../lib/cn';

function CardContent({ className, ...props }: React.ComponentProps<'div'>): ReactElement {
  return (
    <div
      data-slot="card-content"
      className={cn('px-(--card-spacing)', className)}
      {...props}
    />
  );
}
export { CardContent };
