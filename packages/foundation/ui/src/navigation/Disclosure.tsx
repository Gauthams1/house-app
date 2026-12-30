import type { ReactElement, ReactNode } from 'react';
import {
  Collapsible,
  CollapsibleTrigger,
  CollapsibleContent,
} from '../primitives/collapsible';
import { Button } from '../primitives/button';
import { Icon } from '@house/ui-icons';
interface Props {
  summary: ReactNode;
  children: ReactNode;
  defaultOpen?: boolean;
  className?: string;
}
export function Disclosure({
  summary,
  children,
  defaultOpen = false,
  className,
}: Props): ReactElement {
  return (
    <Collapsible className={className} defaultOpen={defaultOpen} data-slot="disclosure">
      <CollapsibleTrigger
        render={<Button variant="ghost" className="house-disclosure-trigger" />}
      >
        <Icon name="chevron-right" className="house-disclosure-chevron" />
        {summary}
      </CollapsibleTrigger>
      <CollapsibleContent keepMounted>{children}</CollapsibleContent>
    </Collapsible>
  );
}
