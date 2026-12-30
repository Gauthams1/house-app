import { useRef, useState } from 'react';
import type { ReactElement, SyntheticEvent } from 'react';
import { Button } from '../primitives/button';
import { Input } from '../primitives/input';
import { ConfirmationDialog } from './ConfirmationDialog';
interface Props {
  title: string;
  /** Above the field: Project name. */
  label: string;
  name: string;
  maxLength: number;
  /** Gets the new name without spaces around it. */
  rename: (name: string) => void;
  close: () => void;
}
/** Asks for another name. An empty one can't be used, and the old one changes nothing. */
export function RenameDialog({
  title,
  label,
  name,
  maxLength,
  rename,
  close,
}: Props): ReactElement {
  const field = useRef<HTMLInputElement>(null);
  const [text, setText] = useState(name);
  const next = text.trim().replace(/\s+/g, ' ');
  const submit = (event: SyntheticEvent): void => {
    event.preventDefault();
    if (!next) return;
    if (next !== name) rename(next);
    close();
  };
  return (
    <ConfirmationDialog title={title} close={close} initialFocus={field}>
      <form onSubmit={submit}>
        <label className="dialog-field">
          {label}
          <Input
            ref={field}
            value={text}
            maxLength={maxLength}
            autoComplete="off"
            onFocus={(event): void => {
              event.currentTarget.select();
            }}
            onChange={(event): void => {
              setText(event.target.value);
            }}
          />
        </label>
        <div className="dialog-actions">
          <Button type="button" variant="ghost" onClick={close}>
            Cancel
          </Button>
          <Button type="submit" variant="default" disabled={!next}>
            Rename
          </Button>
        </div>
      </form>
    </ConfirmationDialog>
  );
}
