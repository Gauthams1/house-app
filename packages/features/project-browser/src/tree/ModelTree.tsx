import { useRef } from 'react';
import type { KeyboardEvent, MouseEvent, ReactElement, RefObject } from 'react';
import { ModelRow } from './ModelRow';
import type { TreeRow } from './rows';
import { treeKey } from './tree-keys';
import type { TreeMove, Typed } from './tree-keys';
import {
  focusRow,
  rowKeyOf,
  useFollowFocus,
  useSelectedInView,
  useTabRow,
} from './row-focus';
interface Props {
  label: string;
  rows: TreeRow[];
  selected: string;
  choose: (row: TreeRow) => void;
  turn: (key: string) => void;
  list: RefObject<HTMLDivElement | null>;
}
type Events = Omit<Props, 'label'>;
/** One handler for the whole tree, so a row needs none of its own. */
function useTreeEvents({ rows, choose, turn, list, selected }: Events): {
  onKeyDown: (event: KeyboardEvent<HTMLDivElement>) => void;
  onClick: (event: MouseEvent<HTMLDivElement>) => void;
} {
  const typed = useRef<Typed>({ text: '', at: -Infinity });
  const follow = useFollowFocus(list, selected);
  const apply = (move: TreeMove): void => {
    if (move.focus !== undefined) focusRow(list.current, move.focus);
    if (move.turn !== undefined) turn(move.turn);
    if (!move.choose) return;
    if (move.choose.element !== selected) follow(move.choose.element ?? '');
    choose(move.choose);
  };
  return {
    onKeyDown: (event): void => {
      if (event.metaKey || event.ctrlKey || event.altKey) return;
      const press = { key: event.key, current: rowKeyOf(event.target), now: Date.now() };
      const result = treeKey(rows, press, typed.current);
      if (!result) return;
      event.preventDefault();
      event.stopPropagation();
      typed.current = result.typed;
      apply(result.move);
    },
    onClick: ({ target }): void => {
      const row = rows.find((r): boolean => r.rowKey === rowKeyOf(target));
      const arrow = (target as Element).closest('[data-twist=true]');
      if (row) apply(arrow || !row.element ? { turn: row.rowKey } : { choose: row });
    },
  };
}
/** The elements of a floor, by room. Arrow keys, Home, End and typed letters move in it. */
export function ModelTree(props: Props): ReactElement {
  const { label, rows, selected, list } = props;
  const [tabRow, setLast] = useTabRow(rows, selected);
  useSelectedInView(list, selected);
  return (
    <div
      role="tree"
      aria-label={label}
      className="model-tree"
      ref={list}
      tabIndex={-1}
      {...useTreeEvents(props)}
      onFocus={(event): void => {
        setLast(rowKeyOf(event.target));
      }}
    >
      {rows.map((row) => (
        <ModelRow
          key={row.rowKey}
          {...row}
          selected={row.element !== undefined && row.element === selected}
          tabbable={row.rowKey === tabRow}
        />
      ))}
    </div>
  );
}
