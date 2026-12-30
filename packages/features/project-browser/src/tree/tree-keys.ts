import type { TreeRow } from './rows';
/** What a key does in the tree. Nothing in it means the key was used without effect. */
export interface TreeMove {
  focus?: string;
  turn?: string;
  choose?: TreeRow;
}
type Move = (rows: TreeRow[], at: number) => TreeMove;
const focusKey = (key: string | undefined): TreeMove =>
  key === undefined ? {} : { focus: key };
const focus = (row: TreeRow | undefined): TreeMove => focusKey(row?.rowKey);
const choose: Move = (rows, at) => {
  const row = rows[at];
  if (!row) return {};
  return row.element ? { choose: row } : { turn: row.rowKey };
};
const moves: Record<string, Move> = {
  ArrowDown: (rows, at) => focus(rows[at + 1]),
  ArrowUp: (rows, at) => focus(rows[at - 1]),
  Home: (rows) => focus(rows[0]),
  End: (rows) => focus(rows.at(-1)),
  ArrowRight: (rows, at) => {
    const row = rows[at];
    if (row?.open === undefined) return {};
    return row.open ? focus(rows[at + 1]) : { turn: row.rowKey };
  },
  ArrowLeft: (rows, at) => {
    const row = rows[at];
    if (row?.open) return { turn: row.rowKey };
    return focusKey(row?.parent);
  },
  Enter: choose,
  ' ': choose,
};
/** Letters typed shortly after each other make one word. */
export interface Typed {
  text: string;
  at: number;
}
const PAUSE = 700;
export function typeLetter(typed: Typed, key: string, now: number): Typed {
  return { text: now - typed.at < PAUSE ? typed.text + key : key, at: now };
}
/** The next row whose name or ID starts with the typed text, going round at the end. */
export function typedRow(
  rows: TreeRow[],
  current: string,
  text: string,
): string | undefined {
  const typed = text.toLowerCase();
  const at = rows.findIndex((row): boolean => row.rowKey === current);
  // One letter moves on to the next match; more letters may stay on the row they found.
  const from = typed.length > 1 ? Math.max(at, 0) : at + 1;
  const turned = [...rows.slice(from), ...rows.slice(0, from)];
  return turned.find((row): boolean =>
    [row.name, row.meta].some((t): boolean => t.toLowerCase().startsWith(typed)),
  )?.rowKey;
}
export interface TreeKey {
  key: string;
  /** Row that has the focus. */
  current: string;
  now: number;
}
/** What a key does, with the word typed so far. Undefined: the tree has no use for it. */
export function treeKey(
  rows: TreeRow[],
  { key, current, now }: TreeKey,
  typed: Typed,
): { move: TreeMove; typed: Typed } | undefined {
  const spaceInWord = key === ' ' && now - typed.at < PAUSE;
  const move = spaceInWord ? undefined : moves[key];
  if (move)
    return {
      move: move(
        rows,
        rows.findIndex((r) => r.rowKey === current),
      ),
      typed,
    };
  if (key.length !== 1) return undefined;
  const word = typeLetter(typed, key, now);
  return { move: focusKey(typedRow(rows, current, word.text)), typed: word };
}
