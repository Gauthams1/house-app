import type { KeyboardEvent, ReactElement, ReactNode } from 'react';
interface Props<T> {
  label: string;
  items: T[];
  /** Id of the item shown at the right. */
  chosen: string | undefined;
  choose: (id: string) => void;
  children: (item: T) => ReactNode;
}
const steps: Record<string, (at: number, last: number) => number> = {
  ArrowDown: (at, last) => Math.min(at + 1, last),
  ArrowUp: (at) => Math.max(at - 1, 0),
  PageDown: (at, last) => Math.min(at + 10, last),
  PageUp: (at) => Math.max(at - 10, 0),
  Home: () => 0,
  End: (_, last) => last,
};
/** Chooses what the result shows. A long list is one stop for the keyboard: arrows move in it. */
export function ResultList<T extends { id: string }>({
  label,
  items,
  chosen,
  choose,
  children,
}: Props<T>): ReactElement {
  function move(event: KeyboardEvent<HTMLElement>): void {
    const at = items.findIndex((item) => item.id === chosen);
    const next = steps[event.key]?.(at, items.length - 1);
    if (next === undefined) return;
    event.preventDefault();
    const row = event.currentTarget.children[next];
    if (row instanceof HTMLElement) row.focus();
    choose(items[next]?.id ?? '');
  }
  return (
    <div
      className="result-list"
      role="listbox"
      aria-label={label}
      tabIndex={-1}
      onKeyDown={move}
    >
      {items.map((item) => (
        <button
          type="button"
          role="option"
          key={item.id}
          aria-selected={item.id === chosen}
          tabIndex={item.id === chosen ? 0 : -1}
          onClick={(): void => {
            choose(item.id);
          }}
        >
          {children(item)}
        </button>
      ))}
    </div>
  );
}
