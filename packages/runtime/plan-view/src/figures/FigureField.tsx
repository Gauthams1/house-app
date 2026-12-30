import { useLayoutEffect, useRef } from 'react';
import type { KeyboardEvent, MouseEvent, ReactElement, RefObject } from 'react';
import type { PlacedFigure } from './place-figures';
import type { PlanFiguresState } from './usePlanFigures';
interface Props extends Pick<PlanFiguresState, 'enter' | 'restore' | 'hold'> {
  figure: PlacedFigure;
  /** The value as the drawing shows it, and the unit in full. */
  text: string;
  unit: string;
  reason: string | undefined;
  /** Gives the focus back to the drawing. */
  leave: () => void;
}
/** One figure on the drawing. It is a field: click it and type. */
export function FigureField(props: Props): ReactElement {
  const { figure, text, unit, reason, enter, restore, hold, leave } = props;
  const { key, name, left, top } = figure;
  const reasonId = `plan-figure-${key}`;
  const press = (event: Press): void => {
    const field = event.currentTarget;
    if (event.key === 'Enter') {
      if (enter(figure, field.value)) field.value = text;
      field.select();
    }
    if (event.key !== 'Escape') return;
    event.preventDefault();
    field.value = text;
    restore(key);
    leave();
  };
  return (
    <>
      <input
        ref={useShownText(text, !!reason)}
        className="plan-figure"
        data-figure={key}
        style={{ left, top }}
        defaultValue={text}
        inputMode="decimal"
        autoComplete="off"
        spellCheck={false}
        aria-label={`${name} in ${unit}`}
        aria-invalid={!!reason}
        aria-describedby={reason && reasonId}
        title={name}
        onMouseDown={selectAll}
        onKeyDown={press}
        onFocus={({ currentTarget }): void => {
          hold(key);
          currentTarget.select();
        }}
        onBlur={({ currentTarget }): void => {
          hold(undefined);
          if (enter(figure, currentTarget.value)) currentTarget.value = text;
        }}
      />
      {reason && (
        <span id={reasonId} hidden>
          {reason}
        </span>
      )}
    </>
  );
}
type Press = KeyboardEvent<HTMLInputElement>;
/**
 * The field keeps what is typed to itself: the drawing changes only when it is used. A
 * wrong value stays in it for as long as it is marked as wrong.
 */
function useShownText(
  text: string,
  isWrong: boolean,
): RefObject<HTMLInputElement | null> {
  const input = useRef<HTMLInputElement>(null);
  useLayoutEffect((): void => {
    const field = input.current;
    if (!field || isWrong) return;
    field.value = text;
    if (document.activeElement === field) field.select();
  }, [text, isWrong]);
  return input;
}
/** The first press selects the whole value; the next one sets the caret. */
function selectAll(event: MouseEvent<HTMLInputElement>): void {
  if (document.activeElement === event.currentTarget) return;
  event.preventDefault();
  event.currentTarget.focus({ preventScroll: true });
  // Letting go of the button inside a selection would set the caret as well.
  const keep = (release: globalThis.MouseEvent): void => {
    release.preventDefault();
  };
  window.addEventListener('mouseup', keep, { once: true });
}
