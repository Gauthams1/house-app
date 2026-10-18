import type { ReactElement, ReactNode } from 'react';
export function EmptyState({ children }: { children: ReactNode }): ReactElement {
  return <p className="house-empty-state">{children}</p>;
}
