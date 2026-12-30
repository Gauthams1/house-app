import { useId } from 'react';
import type { ReactElement, ReactNode } from 'react';
/** One group of a form. */
export function Section({
  title,
  children,
}: {
  title?: string;
  children: ReactNode;
}): ReactElement {
  const id = useId();
  return (
    <section className="settings-section" aria-labelledby={title ? id : undefined}>
      {title && <h2 id={id}>{title}</h2>}
      {children}
    </section>
  );
}
/** A short sentence below a control: what it does, or what it does not do. */
export function Hint({ children }: { children: ReactNode }): ReactElement {
  return <p className="settings-hint">{children}</p>;
}
