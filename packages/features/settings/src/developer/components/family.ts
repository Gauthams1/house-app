import type { ReactElement } from 'react';
export interface SampleProps {
  /** For controls that are not form controls of the browser; the others follow by themselves. */
  disabled: boolean;
  /** Counts what you activate. Changed fields count by themselves. */
  act: () => void;
  /** Appearance of the column, for parts that open outside it. */
  theme: 'light' | 'dark';
}
export interface Family {
  name: string;
  /** What to import from `@house/ui`. */
  parts: string;
  Sample: (props: SampleProps) => ReactElement;
  /** Nothing in it can be activated. */
  still?: boolean;
}
