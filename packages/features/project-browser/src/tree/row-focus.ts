import { useEffect, useRef, useState } from 'react';
import type { RefObject } from 'react';
import type { TreeRow } from './rows';
export const rowKeyOf = (target: EventTarget): string =>
  (target as HTMLElement).closest<HTMLElement>('[data-key]')?.dataset['key'] ?? '';
export function focusRow(list: HTMLElement | null, key: string): void {
  list?.querySelector<HTMLElement>(`[data-key="${CSS.escape(key)}"]`)?.focus();
}
/**
 * The one row that Tab reaches: the one that had the focus last, otherwise the selected
 * one, otherwise the first.
 */
export function useTabRow(
  rows: TreeRow[],
  selected: string,
): [string | undefined, (key: string) => void] {
  const [last, setLast] = useState('');
  const row =
    rows.find((r): boolean => r.rowKey === last) ??
    rows.find((r): boolean => r.element === selected) ??
    rows[0];
  return [row?.rowKey, setLast];
}
/**
 * After a row of another floor was chosen, that floor is shown and the row is gone.
 * The focus then goes to the same element in the new list. Returns how to ask for that.
 */
export function useFollowFocus(
  list: RefObject<HTMLElement | null>,
  selected: string,
): (element: string) => void {
  const wanted = useRef('');
  useEffect(() => {
    if (!selected || wanted.current !== selected) return;
    wanted.current = '';
    list.current?.querySelector<HTMLElement>('[aria-selected=true]')?.focus();
  }, [list, selected]);
  return (element): void => {
    wanted.current = element;
  };
}
/**
 * Scrolls to the selected row when the selection changes; in a hidden panel, as soon as it
 * is opened. The focus stays where it is.
 */
export function useSelectedInView(
  list: RefObject<HTMLElement | null>,
  selected: string,
): void {
  useEffect(() => {
    const node = list.current;
    if (!node || !selected) return;
    const show = (): boolean => {
      if (!node.offsetParent) return false;
      node.querySelector('[aria-selected=true]')?.scrollIntoView({ block: 'nearest' });
      return true;
    };
    if (show()) return;
    const opened = new ResizeObserver((): void => {
      if (show()) opened.disconnect();
    });
    opened.observe(node);
    return (): void => {
      opened.disconnect();
    };
  }, [list, selected]);
}
