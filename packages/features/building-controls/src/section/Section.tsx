import type { ReactElement, ReactNode } from 'react';
interface Props {
  title: string;
  children: ReactNode;
}
/** A titled part of the panel. */
export function Section({ title, children }: Props): ReactElement {
  return (
    <section className="build-group" aria-label={title}>
      <h3>{title}</h3>
      {children}
    </section>
  );
}
/** A sentence that says how something works, or why it is not possible. */
export function Say({ children }: { children: ReactNode }): ReactElement {
  return <p className="build-say">{children}</p>;
}
