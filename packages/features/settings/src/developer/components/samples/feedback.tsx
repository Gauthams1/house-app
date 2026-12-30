import type { ReactElement } from 'react';
import { Badge, EmptyState, Skeleton, StatusMessage } from '@house/ui';
import { Hint } from '../../../layout/Section';
import type { Family } from '../family';
function CountsAndKeys(): ReactElement {
  return (
    <>
      <div className="settings-line">
        Issues <Badge>13</Badge>
        <Badge variant="secondary">Draft</Badge>
        <Badge variant="outline">Local</Badge>
        <Badge variant="destructive">Overlaps</Badge>
      </div>
      <div className="settings-line">
        <kbd>⌘Z</kbd>
        <kbd>Escape</kbd>
      </div>
    </>
  );
}
function Guidance(): ReactElement {
  return (
    <>
      <Hint>For new projects only.</Hint>
      <StatusMessage>Saved on this device</StatusMessage>
      <StatusMessage error>The house does not fit.</StatusMessage>
    </>
  );
}
function Empty(): ReactElement {
  return <EmptyState>No reviewers yet. Add a reviewer by name.</EmptyState>;
}
function Loading(): ReactElement {
  return (
    <>
      <Skeleton className="h-5 w-40" />
      <Skeleton className="h-16" />
    </>
  );
}
export const feedback: Family[] = [
  { name: 'Counts and keys', parts: 'Badge', Sample: CountsAndKeys, still: true },
  {
    name: 'Errors and guidance',
    parts: 'StatusMessage',
    Sample: Guidance,
    still: true,
  },
  { name: 'Empty state', parts: 'EmptyState', Sample: Empty, still: true },
  { name: 'Loading', parts: 'Skeleton', Sample: Loading, still: true },
];
