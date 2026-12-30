import type { ReactElement, ReactNode } from 'react';
interface SectionProps {
  title: string;
  children: ReactNode;
}
export function Section({ title, children }: SectionProps): ReactElement {
  return (
    <section className="sel-part">
      <h4>{title}</h4>
      {children}
    </section>
  );
}
/** Fields in two columns; in a narrow tray one below the other. */
export function Pair({ children }: Pick<SectionProps, 'children'>): ReactElement {
  return <div className="sel-pair">{children}</div>;
}
interface ReadingProps {
  label: string;
  value: ReactNode;
  wide?: boolean;
}
/** A value as text, for people who may look but not change it. */
export function Reading({ label, value, wide }: ReadingProps): ReactElement {
  return (
    <dl className={wide ? 'sel-reading sel-wide' : 'sel-reading'}>
      <dt>{label}</dt>
      <dd>{value}</dd>
    </dl>
  );
}
interface FactsProps {
  /** Name and value; a fact without a value is left out. */
  facts: [name: string, value: string | false | undefined][];
}
export function Facts({ facts }: FactsProps): ReactElement {
  return (
    <dl className="sel-facts">
      {facts
        .filter(([, value]): boolean => Boolean(value))
        .map(([name, value]): ReactElement => (
          <div key={name}>
            <dt>{name}</dt>
            <dd>{value}</dd>
          </div>
        ))}
    </dl>
  );
}
