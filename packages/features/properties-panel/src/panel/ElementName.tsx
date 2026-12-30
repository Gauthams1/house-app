import { useEffect, useId, useRef, useState } from 'react';
import type { KeyboardEvent, ReactElement } from 'react';
import { Problem, Textarea, useStagedText } from '@house/ui';
import { useSelected } from '../edit/SelectedElement';
import { focusHeading, headingId } from './focus-heading';
/** The name as the heading of the panel. Press it to rename the element in place. */
export function ElementName(): ReactElement {
  const { element, readOnly } = useSelected();
  const [renaming, setRenaming] = useState(false);
  const close = (): void => {
    setRenaming(false);
  };
  if (renaming && !readOnly) return <NameField close={close} />;
  if (readOnly)
    return (
      <h2 className="sel-name" id={headingId} tabIndex={-1}>
        {element.name}
      </h2>
    );
  return (
    <h2 className="sel-name">
      <button
        type="button"
        id={headingId}
        title="Rename"
        onClick={(): void => {
          setRenaming(true);
        }}
      >
        {element.name}
      </button>
    </h2>
  );
}
function NameField({ close }: { close: () => void }): ReactElement {
  const { element, edit } = useSelected();
  const errorId = useId();
  const field = useRef<HTMLTextAreaElement>(null);
  const commit = (text: string): string => {
    const name = text.trim().replace(/\s+/g, ' ');
    return name
      ? edit((e) => ({ ...e, name }))
      : `Enter a name. Kept as “${element.name}”.`;
  };
  const staged = useStagedText({ shown: element.name, commit }, field);
  useEffect(() => {
    field.current?.focus();
    field.current?.select();
  }, []);
  const press = (event: KeyboardEvent): void => {
    if (event.key !== 'Enter' && event.key !== 'Escape') return;
    event.preventDefault();
    if (event.key === 'Escape') staged.restore();
    else if (!staged.settle(true)) return;
    close();
    focusHeading();
  };
  return (
    <div className="sel-name">
      <Textarea
        ref={field}
        rows={1}
        maxLength={120}
        aria-label="Name"
        value={staged.text}
        {...(staged.problem ? { 'aria-invalid': true, 'aria-describedby': errorId } : {})}
        onChange={(event): void => {
          staged.change(event.target.value);
        }}
        onKeyDownCapture={press}
        onBlur={(): void => {
          if (staged.settle()) close();
        }}
      />
      <Problem id={errorId} text={staged.problem} />
    </div>
  );
}
