import { Input } from '../primitives/input';
import { useId, useState } from 'react';
import type { ComponentProps, FocusEvent, ReactElement } from 'react';
import { judgeDraft, rejectionText, staleText, stagedFieldKey } from './staged-field-key';
type InputProps = Pick<
  ComponentProps<'input'>,
  'onBlur' | 'onChange' | 'onKeyDown' | 'aria-invalid' | 'aria-describedby'
>;
interface Options {
  label: string;
  shown: string;
  commit: (value: number) => string;
}
interface CommitField {
  error: string;
  errorId: string;
  inputProps: InputProps;
}
/** Applies the draft; rejected, empty and unchanged drafts restore the committed text. */
function settle(input: HTMLInputElement, options: Options): string {
  const { label, shown, commit } = options;
  const verdict = judgeDraft(input.value, shown, input.validity.badInput);
  const reason = verdict.kind === 'commit' ? commit(verdict.value) : '';
  if (verdict.kind !== 'commit' || reason) input.value = shown;
  if (verdict.kind === 'rejected') return rejectionText(label, verdict.reason);
  return reason ? rejectionText(label, reason) : '';
}
function useCommitField(options: Options): CommitField {
  const { label, shown } = options;
  const errorId = `${useId()}-error`;
  const [seen, setSeen] = useState(shown);
  const [dirty, setDirty] = useState(false);
  const [error, setError] = useState('');
  if (seen !== shown) {
    setSeen(shown);
    setDirty(false);
    setError(dirty ? staleText(label, shown) : '');
  }
  return {
    error,
    errorId,
    inputProps: {
      ...(error ? { 'aria-invalid': true, 'aria-describedby': errorId } : {}),
      onChange: (): void => {
        setDirty(true);
        setError('');
      },
      onKeyDown: (event): void => {
        stagedFieldKey(event, shown);
      },
      onBlur: (event: FocusEvent<HTMLInputElement>): void => {
        setDirty(false);
        setError(settle(event.currentTarget, options));
      },
    },
  };
}
interface Props {
  label: string;
  value: number;
  /** Return an empty string when the edit was applied, otherwise the rejection reason. */
  commit: (value: number) => string;
  /** Text shown for the committed value; defaults to the number itself. */
  shown?: string;
  step?: number | string;
  /** Changes when the field must reset to a different subject or display unit. */
  identity?: string;
}
export function CommitNumber({
  label,
  value,
  commit,
  shown = String(value),
  step = '0.1',
  identity = String(value),
}: Props): ReactElement {
  const field = useCommitField({ label, shown, commit });
  return (
    <div className="grid min-w-0 gap-1.5">
      <label>
        {label}
        <Input
          type="number"
          step={step}
          key={`${identity}|${shown}`}
          defaultValue={shown}
          {...field.inputProps}
        />
      </label>
      {field.error && (
        <p
          role="alert"
          id={field.errorId}
          className="text-[11px] leading-snug text-destructive"
        >
          {field.error}
        </p>
      )}
    </div>
  );
}
