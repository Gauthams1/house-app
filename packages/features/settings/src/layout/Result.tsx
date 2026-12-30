import { useCallback, useState } from 'react';
import type { ReactElement, ReactNode, RefCallback } from 'react';
interface Props {
  /** Left out when what stands on the table names itself. */
  title?: ReactNode;
  /** At the right of the title. */
  note?: ReactNode;
  children: ReactNode;
  /** The line below the stage. */
  left?: ReactNode;
  right?: ReactNode;
  /** Facts below the drawing. */
  below?: ReactNode;
}
/** The table at the right: a title, what the settings make, and one line about it. */
export function Result({
  title,
  note,
  children,
  left,
  right,
  below,
}: Props): ReactElement {
  const scroll = useScrollStop('Preview');
  return (
    <div className="settings-result" {...scroll}>
      {title && (
        <div className="result-head">
          <h2>{title}</h2>
          <span>{note}</span>
        </div>
      )}
      <div className="result-stage">{children}</div>
      {Boolean(left ?? right) && (
        <div className="result-line">
          <span>{left}</span>
          <span>{right}</span>
        </div>
      )}
      {below}
    </div>
  );
}
export function NoMatches(): ReactElement {
  return (
    <Result title="No matches">
      <Plate>Change your search or filters.</Plate>
    </Result>
  );
}
/** A sheet of card on the table that holds facts instead of a drawing. */
export function Plate({ children }: { children: ReactNode }): ReactElement {
  return <div className="settings-plate">{children}</div>;
}
export function PlateSection({
  title,
  children,
}: {
  title?: ReactNode;
  children: ReactNode;
}): ReactElement {
  return (
    <section>
      {title && <h3>{title}</h3>}
      {children}
    </section>
  );
}
/** Names at the left, values at the right. */
export function Facts({ facts }: { facts: [string, ReactNode][] }): ReactElement {
  return (
    <dl className="settings-facts">
      {facts.map(([name, value]) => (
        <div key={name}>
          <dt>{name}</dt>
          <dd>{value}</dd>
        </div>
      ))}
    </dl>
  );
}
/** Text of a file or a command. */
export function Code({
  label,
  children,
}: {
  label: string;
  children: string;
}): ReactElement {
  return (
    <pre className="settings-code" {...useScrollStop(label)}>
      {children}
    </pre>
  );
}
interface ScrollStop {
  ref: RefCallback<HTMLElement>;
  role?: 'region';
  tabIndex?: 0;
  'aria-label'?: string;
}
/** Makes an area a stop for the keyboard while its content is longer than it is. */
function useScrollStop(label: string): ScrollStop {
  const [scrolls, setScrolls] = useState(false);
  const ref = useCallback((element: HTMLElement | null): (() => void) | undefined => {
    if (!element) return undefined;
    const observer = new ResizeObserver((): void => {
      setScrolls(element.scrollHeight > element.clientHeight + 1);
    });
    observer.observe(element);
    for (const child of Array.from(element.children)) observer.observe(child);
    return (): void => {
      observer.disconnect();
    };
  }, []);
  return scrolls ? { ref, role: 'region', tabIndex: 0, 'aria-label': label } : { ref };
}
