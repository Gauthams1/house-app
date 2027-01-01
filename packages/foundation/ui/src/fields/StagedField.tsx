import { useId, useRef } from 'react';
import type { KeyboardEvent, ReactElement } from 'react';
import { Input } from '../primitives/input';
import { useStagedText } from './useStagedText';
import type { StagedText } from './useStagedText';
type Nudge = (text: string, steps: number) => string;
interface Props {
  label: string;
  /** The committed value as text, without its unit. */
  shown: string;
  /** Uses what was typed. Returns why it could not, or an empty string. */
  commit: (text: string) => string;
  /** Marks a number: written behind it, and the field selects its text on focus. */
  unit?: string;
  /** The text after an arrow key: one step up or down, ten with Shift. */
  nudge?: Nudge;
  readOnly?: boolean;
  maxLength?: number;
}
/** What a key does in the field; undefined leaves it to the browser. */
function keyAction(
  { key, shiftKey }: KeyboardEvent,
  staged: StagedText,
  nudge?: Nudge,
): (() => unknown) | undefined {
  if (key === 'Enter') return () => staged.settle(true);
  if (key === 'Escape') return staged.open ? staged.restore : undefined;
  const up = { ArrowUp: 1, ArrowDown: -1 }[key];
  if (up === undefined || !nudge) return undefined;
  return (): void => {
    staged.change(nudge(staged.text, shiftKey ? up * 10 : up));
  };
}
/** A labelled field that keeps what you type until you leave it or press Enter. */
export function StagedField(props: Props): ReactElement {
  const { label, unit, shown, commit, nudge, readOnly = false, maxLength } = props;
  const errorId = useId();
  const input = useRef<HTMLInputElement>(null);
  const staged = useStagedText({ shown, commit }, input);
  const selectAll = (): void => {
    if (unit !== undefined) setTimeout(() => input.current?.select());
  };
  return (
    <div className="grid min-w-0 content-start gap-[3px]">
      <label className="grid gap-[3px]">
        <span className="text-xs/[15px] text-muted-foreground">{label}</span>
        <span className="relative block">
          <Input
            ref={input}
            className={unit ? 'pr-7' : ''}
            inputMode={unit === undefined ? 'text' : 'decimal'}
            autoComplete="off"
            value={staged.text}
            readOnly={readOnly}
            maxLength={maxLength}
            data-staged={staged.open ? 'open' : 'clean'}
            {...(staged.problem
              ? { 'aria-invalid': true, 'aria-describedby': errorId }
              : {})}
            onChange={(event): void => {
              staged.change(event.target.value);
            }}
            onKeyDownCapture={(event): void => {
              const act = readOnly ? undefined : keyAction(event, staged, nudge);
              if (!act) return;
              event.preventDefault();
              act();
              if (event.key === 'Enter' || event.key === 'Escape') selectAll();
            }}
            onFocus={selectAll}
            onBlur={(): void => {
              staged.settle();
            }}
          />
          <Unit text={unit} />
        </span>
      </label>
      <Problem id={errorId} text={staged.problem} />
    </div>
  );
}
function Unit({ text }: { text: string | undefined }): ReactElement | null {
  if (!text) return null;
  return (
    <span className="pointer-events-none absolute top-[7px] right-[9px] text-muted-foreground">
      {text}
    </span>
  );
}
interface ProblemProps {
  text: string;
  id?: string;
}
/** Why something could not be done, read out when it appears. */
export function Problem({ text, id }: ProblemProps): ReactElement | null {
  if (!text) return null;
  return (
    <p role="alert" id={id} className="m-0 text-xs font-medium text-destructive">
      {text}
    </p>
  );
}
