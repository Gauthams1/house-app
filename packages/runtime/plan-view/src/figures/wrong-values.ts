import { useState } from 'react';
import type { Element } from '@house/editor-state';
import type { FigureKey } from './element-figures';
/** A value that somebody typed and that is not possible. */
export interface Problem {
  key: FigureKey;
  reason: string;
}
/** The wrong values in the figures of one element as it is now, the latest last. */
export interface WrongValues {
  of: Element | undefined;
  problems: Problem[];
}
export const noneWrong: WrongValues = { of: undefined, problems: [] };
/** What is wrong after a figure was used: with a reason when its value is not possible. */
export function afterUse(
  now: WrongValues,
  of: Element | undefined,
  key: FigureKey,
  reason: string | undefined,
): WrongValues {
  const others = now.of === of ? now.problems.filter((p): boolean => p.key !== key) : [];
  if (reason) return { of, problems: [...others, { key, reason }] };
  return others.length === now.problems.length ? now : { of, problems: others };
}
type Report = (key: FigureKey, reason?: string) => void;
/**
 * A wrong value stays in its figure until it is put right. When the element changes in any
 * way, the reasons no longer hold, and all figures show what is true again.
 */
export function useWrongValues(element: Element | undefined): [Problem[], Report] {
  const [wrong, setWrong] = useState(noneWrong);
  if (wrong.problems.length && wrong.of !== element) setWrong(noneWrong);
  return [
    wrong.of === element ? wrong.problems : [],
    (key, reason): void => {
      setWrong((now) => afterUse(now, element, key, reason));
    },
  ];
}
