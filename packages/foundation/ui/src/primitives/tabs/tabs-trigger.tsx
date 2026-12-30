import type { ReactElement } from 'react';
import { Tabs as TabsPrimitive } from '@base-ui/react/tabs';
import { cn } from '../../lib/cn';

function TabsTrigger({ className, ...props }: TabsPrimitive.Tab.Props): ReactElement {
  return (
    <TabsPrimitive.Tab
      data-slot="tabs-trigger"
      className={cn(
        'flex flex-1 cursor-pointer items-center justify-center gap-[7px] rounded-sm px-[11px] text-sm font-medium whitespace-nowrap disabled:pointer-events-none disabled:opacity-45',
        'group-data-[variant=default]/tabs-list:hover:bg-hover group-data-[variant=default]/tabs-list:data-active:bg-ink group-data-[variant=default]/tabs-list:data-active:text-tray',
        'group-data-[variant=line]/tabs-list:text-muted-foreground group-data-[variant=line]/tabs-list:-outline-offset-2 group-data-[variant=line]/tabs-list:hover:text-foreground group-data-[variant=line]/tabs-list:data-active:font-semibold group-data-[variant=line]/tabs-list:data-active:text-foreground group-data-[variant=line]/tabs-list:data-active:shadow-[inset_0_-3px_0_var(--ink)]',
        className,
      )}
      {...props}
    />
  );
}
export { TabsTrigger };
