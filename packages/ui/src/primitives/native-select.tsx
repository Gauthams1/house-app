import type { ComponentProps, ReactElement } from 'react';
import { cn } from '../lib/cn';
export function NativeSelect({
  className,
  ...props
}: ComponentProps<'select'>): ReactElement {
  return (
    <select
      data-slot="native-select"
      className={cn(
        'h-8 min-w-0 rounded-lg border border-input bg-background px-2.5 text-sm text-foreground focus-visible:ring-3 focus-visible:ring-ring/50 disabled:opacity-50',
        className,
      )}
      {...props}
    />
  );
}
