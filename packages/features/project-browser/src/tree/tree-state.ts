/** What a person has opened and typed in the Model panel. None of it is in the document. */
export interface TreeState {
  query: string;
  /** Rows opened by hand or by selecting something in them. */
  open: ReadonlySet<string>;
  /** Rows turned the other way during the current search. */
  flipped: ReadonlySet<string>;
  /** The search also lists the other floors. */
  wide: boolean;
  /** Selection whose row was opened last. */
  shown: string;
}
export type TreeAction =
  | { type: 'find'; query: string }
  | { type: 'widen' }
  | { type: 'turn'; key: string }
  | { type: 'reveal'; shown: string; key: string | undefined };
export const closedTree: TreeState = {
  query: '',
  open: new Set(),
  flipped: new Set(),
  wide: false,
  shown: '',
};
export const isSearch = (state: TreeState): boolean => state.query.trim() !== '';
function turned(keys: ReadonlySet<string>, key: string): ReadonlySet<string> {
  const next = new Set(keys);
  if (!next.delete(key)) next.add(key);
  return next;
}
export function treeReducer(state: TreeState, action: TreeAction): TreeState {
  switch (action.type) {
    case 'find':
      return {
        ...state,
        query: action.query,
        flipped: new Set(),
        wide: state.wide && action.query.trim() !== '',
      };
    case 'widen':
      return { ...state, wide: true };
    case 'turn':
      return isSearch(state)
        ? { ...state, flipped: turned(state.flipped, action.key) }
        : { ...state, open: turned(state.open, action.key) };
    case 'reveal':
      return {
        ...state,
        shown: action.shown,
        open: action.key ? new Set([...state.open, action.key]) : state.open,
      };
  }
}
