import type { ReactElement, ReactNode } from 'react';
export function SetupStep({
  number,
  title,
  children,
}: {
  number: string;
  title: string;
  children: ReactNode;
}): ReactElement {
  return (
    <section className="connection-step">
      <h3>
        <span>{number}</span>
        {title}
      </h3>
      <div>{children}</div>
    </section>
  );
}
