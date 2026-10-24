import type { ReactElement } from 'react';
import { EmptyState, StatusMessage, Badge, Skeleton } from '@house/ui';
export function FeedbackExample({ id }: { id: string }): ReactElement {
  if (id === 'empty')
    return <EmptyState>No rooms on this floor. Add a room to begin.</EmptyState>;
  if (id === 'status')
    return (
      <>
        <StatusMessage>Project saved on this device.</StatusMessage>
        <StatusMessage error>
          Window crosses the host wall. Reduce its width.
        </StatusMessage>
      </>
    );
  if (id === 'badge')
    return (
      <div className="developer-actions">
        <Badge>Active</Badge>
        <Badge variant="secondary">Draft</Badge>
        <Badge variant="destructive">Needs review</Badge>
        <Badge variant="outline">Local</Badge>
      </div>
    );
  return (
    <div aria-label="Loading example" className="component-skeleton">
      <Skeleton className="h-5 w-40" />
      <Skeleton className="h-16 w-full" />
      <StatusMessage>Loading project preview…</StatusMessage>
    </div>
  );
}
