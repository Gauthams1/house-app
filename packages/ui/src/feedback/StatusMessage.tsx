import type { ReactElement, ReactNode } from 'react';
export function StatusMessage({
  children,
  error = false,
}: {
  children: ReactNode;
  error?: boolean;
}): ReactElement {
  return (
    <p role={error ? 'alert' : 'status'} className={error ? 'danger' : undefined}>
      {children}
    </p>
  );
}
