import { useRef, useState } from 'react';
import type { ReactElement, RefObject, SyntheticEvent } from 'react';
import { useBuildingCommand } from '@house/editor-react';
import { Button, ConfirmationDialog, Input, Problem } from '@house/ui';
/** Starts the house over, on a sample plot. */
export function ReplaceHouse({ disabled }: { disabled: boolean }): ReactElement {
  const [asked, setAsked] = useState(false);
  return (
    <div className="build-actions">
      <Button
        variant="destructive"
        disabled={disabled}
        onClick={(): void => {
          setAsked(true);
        }}
      >
        Replace house…
      </Button>
      {asked && (
        <ReplaceDialog
          close={(): void => {
            setAsked(false);
          }}
        />
      )}
    </div>
  );
}
const MOST = 20;
/** A number of floors, or undefined when the text is not one. */
function floorCount(text: string): number | undefined {
  const count = Number(text.trim() || NaN);
  return Number.isInteger(count) && count >= 0 && count <= MOST ? count : undefined;
}
interface Replacement {
  form: RefObject<HTMLFormElement | null>;
  counts: Record<'upper' | 'basements', string>;
  change: (counts: Partial<Replacement['counts']>) => void;
  problem: string;
  submit: (event: SyntheticEvent) => void;
}
function useReplacement(close: () => void): Replacement {
  const command = useBuildingCommand();
  const form = useRef<HTMLFormElement>(null);
  const [counts, setCounts] = useState({ upper: '1', basements: '1' });
  const [problem, setProblem] = useState('');
  const submit = (event: SyntheticEvent): void => {
    event.preventDefault();
    const [upper, basements] = [counts.upper, counts.basements].map(floorCount);
    if (upper === undefined || basements === undefined) {
      setProblem(`Enter 0 to ${String(MOST)} floors.`);
      form.current?.querySelectorAll('input')[upper === undefined ? 0 : 1]?.focus();
      return;
    }
    const reason = command({ type: 'new', upper, basements }, true);
    setProblem(reason);
    if (!reason) close();
  };
  const change = (next: Partial<Replacement['counts']>): void => {
    setCounts({ ...counts, ...next });
  };
  return { form, counts, change, problem, submit };
}
function ReplaceDialog({ close }: { close: () => void }): ReactElement {
  const first = useRef<HTMLInputElement>(null);
  const { form, counts, change, problem, submit } = useReplacement(close);
  const wrong = (text: string): boolean => !!problem && floorCount(text) === undefined;
  return (
    <ConfirmationDialog
      title="Replace the house in this project?"
      close={close}
      initialFocus={first}
    >
      <p>
        Replaces it with an empty ground floor on a 24 × 20 m sample plot. Undo brings it
        back.
      </p>
      <form ref={form} className="build-replace" noValidate onSubmit={submit}>
        <div className="build-pair">
          <CountField
            label="Upper floors"
            text={counts.upper}
            wrong={wrong(counts.upper)}
            change={(upper): void => {
              change({ upper });
            }}
            input={first}
          />
          <CountField
            label="Basements"
            text={counts.basements}
            wrong={wrong(counts.basements)}
            change={(basements): void => {
              change({ basements });
            }}
          />
        </div>
        <Problem text={problem} />
        <div className="dialog-actions">
          <Button type="button" variant="secondary" onClick={close}>
            Cancel
          </Button>
          <Button type="submit" variant="destructive">
            Replace house
          </Button>
        </div>
      </form>
    </ConfirmationDialog>
  );
}
interface CountProps {
  label: string;
  text: string;
  wrong: boolean;
  change: (text: string) => void;
  input?: RefObject<HTMLInputElement | null>;
}
function CountField({ label, text, wrong, change, input }: CountProps): ReactElement {
  return (
    <label className="build-field">
      {label}
      <Input
        ref={input}
        type="number"
        min={0}
        max={MOST}
        value={text}
        aria-invalid={wrong || undefined}
        onChange={(event): void => {
          change(event.target.value);
        }}
      />
    </label>
  );
}
