import { useState } from 'react';
import type { KeyboardEvent, ReactElement } from 'react';
import { usePreferences } from '@house/editor-react';
import { Icon } from '@house/ui';
import { useFoundRows } from './useFoundRows';
import type { FoundRow } from './useFoundRows';
interface Props {
  /** Something was chosen. */
  done: () => void;
}
/** The popover would do this a frame later, and letters typed until then would be lost. */
const focusAtOnce = (field: HTMLInputElement | null): void => {
  field?.focus({ preventScroll: true });
};
/** The arrow keys go through the list while the cursor stays in the field. */
export function FindSheet({ done }: Props): ReactElement {
  const [text, setText] = useState('');
  const [at, setAt] = useState(0);
  const { elements, assets } = useFoundRows(text, done);
  const rows = [...elements, ...assets];
  const marked = rows[at] ?? rows[0];
  const mark = (row: FoundRow): void => {
    setAt(rows.indexOf(row));
  };
  const press = (event: KeyboardEvent): void => {
    const step = { ArrowDown: 1, ArrowUp: -1 }[event.key];
    if (step && rows.length) setAt((at + step + rows.length) % rows.length);
    else if (event.key === 'Enter') marked?.choose();
    else return;
    event.preventDefault();
  };
  return (
    <>
      <label className="find-field">
        <Icon name="find" />
        <input
          ref={focusAtOnce}
          type="search"
          role="combobox"
          aria-label="Find an element or object"
          placeholder="Find an element or object"
          autoComplete="off"
          aria-expanded={rows.length > 0}
          aria-controls="find-results"
          aria-activedescendant={marked?.id}
          value={text}
          onChange={(event): void => {
            setText(event.target.value);
            setAt(0);
          }}
          onKeyDown={press}
        />
      </label>
      <div className="find-results" id="find-results" role="listbox" aria-label="Found">
        <Rows label="In this house" rows={elements} marked={marked} mark={mark} />
        <Rows label="In the library" rows={assets} marked={marked} mark={mark} heading />
      </div>
      <Said text={text.trim()} found={rows.length} />
    </>
  );
}
interface RowsProps {
  label: string;
  rows: FoundRow[];
  heading?: boolean;
  marked: FoundRow | undefined;
  mark: (row: FoundRow) => void;
}
function Rows({ label, rows, heading, marked, mark }: RowsProps): ReactElement | null {
  if (!rows.length) return null;
  return (
    <div role="group" aria-label={label}>
      {heading && <p>{label}</p>}
      {rows.map((row) => (
        <Row key={row.id} row={row} marked={row === marked} mark={mark} />
      ))}
    </div>
  );
}
interface RowProps {
  row: FoundRow;
  marked: boolean;
  mark: (row: FoundRow) => void;
}
function Row({ row, marked, mark }: RowProps): ReactElement {
  return (
    <button
      ref={(element): void => {
        if (marked) element?.scrollIntoView({ block: 'nearest' });
      }}
      type="button"
      role="option"
      tabIndex={-1}
      id={row.id}
      aria-selected={marked}
      onPointerMove={(): void => {
        if (!marked) mark(row);
      }}
      onClick={row.choose}
    >
      <Icon name={row.icon} />
      <span>{row.name}</span>
      <small>{row.about}</small>
    </button>
  );
}
function Said({ text, found }: { text: string; found: number }): ReactElement {
  const { projectName } = usePreferences();
  if (!text)
    return <p>Type a name or an ID. Every floor and the library are searched.</p>;
  return (
    <p role="status" className={found ? 'sr-only' : undefined}>
      {found
        ? `${String(found)} found`
        : `Nothing in ${projectName} or the library matches “${text}”.`}
    </p>
  );
}
