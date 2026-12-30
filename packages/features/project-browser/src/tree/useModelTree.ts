import { useMemo, useReducer } from 'react';
import type { Dispatch } from 'react';
import {
  areaLabel,
  useEditorSelection,
  useLevelName,
  usePreferences,
  useWorkspace,
} from '@house/editor-react';
import type { Element } from '@house/editor-state';
import { branches } from './branches';
import type { Branch } from './branches';
import type { Naming } from './naming';
import { treeRows } from './rows';
import type { TreeRow } from './rows';
import { matches, searchWords } from './search';
import { closedTree, isSearch, treeReducer } from './tree-state';
import type { TreeAction, TreeState } from './tree-state';
export interface ModelTreeModel extends Pick<TreeState, 'query' | 'wide'> {
  rows: TreeRow[];
  /** Name of the floor that is shown. */
  floor: string;
  empty: boolean;
  searching: boolean;
  /** Finds on this floor and on the others. */
  found: number;
  elsewhere: number;
  /** The selected element, when it is on this floor. */
  selected: string;
  change: Dispatch<TreeAction>;
}
type Workspace = ReturnType<typeof useWorkspace>;
const levelOf = (e: Element): string => e.levelId ?? 'G';
/** What stands on the floor, and the stairs and ramps that arrive on it. */
function useBranches({ elements, building, activeLevel }: Workspace): Branch[] {
  return useMemo(
    () =>
      branches(
        building
          ? elements.filter(
              (e): boolean =>
                levelOf(e) === activeLevel || e.circulation?.to === activeLevel,
            )
          : elements,
      ),
    [elements, building, activeLevel],
  );
}
function useNaming({ elements, building, activeLevel }: Workspace): Naming {
  const preferences = usePreferences();
  return useMemo((): Naming => {
    const names = new Map(elements.map((e): [string, string] => [e.id, e.name]));
    const floors = new Map(
      building?.levels.map((l): [string, string] => [l.id, l.name]) ?? [],
    );
    const precision = preferences.precision === '0' ? '0' : '1';
    return {
      nameOf: (id) => names.get(id),
      floorOf: (id) => floors.get(id) ?? id,
      areaOf: (room) => areaLabel(room.width * room.depth, { ...preferences, precision }),
      floor: activeLevel,
    };
  }, [elements, building, activeLevel, preferences]);
}
/** One branch per other floor that has a find. */
function otherFloors(state: Workspace, words: string[], naming: Naming): Branch[] {
  const others = state.building?.levels.filter((l) => l.id !== state.activeLevel) ?? [];
  const finds = state.elements.filter(
    (e): boolean => e.circulation?.to !== state.activeLevel && matches(e, words, naming),
  );
  return others
    .map(({ id, name }): Branch => ({
      key: `floor:${id}`,
      name,
      items: finds.filter((e): boolean => levelOf(e) === id),
    }))
    .filter((branch): boolean => branch.items.length > 0);
}
const nothingTurned: ReadonlySet<string> = new Set();
export function useModelTree(): ModelTreeModel {
  const workspace = useWorkspace();
  const naming = useNaming(workspace);
  const here = useBranches(workspace);
  const [state, change] = useReducer(treeReducer, closedTree);
  const selected = useEditorSelection().element?.id ?? '';
  const shown = `${workspace.activeLevel}:${selected}`;
  if (state.shown !== shown)
    change({ type: 'reveal', shown, key: holder(here, selected) });
  const lists = useMemo(() => {
    const words = searchWords(state.query);
    const others = words.length ? otherFloors(workspace, words, naming) : [];
    const view = { naming, words, turned: words.length ? state.flipped : state.open };
    return {
      rows: treeRows([...here, ...(state.wide ? others : [])], view),
      found: treeRows(here, { ...view, turned: nothingTurned }).filter((r) => r.hit)
        .length,
      elsewhere: others.reduce((sum, floor): number => sum + floor.items.length, 0),
    };
  }, [workspace, naming, here, state.query, state.flipped, state.open, state.wide]);
  return {
    ...lists,
    query: state.query,
    wide: state.wide,
    searching: isSearch(state),
    floor: useLevelName(),
    empty: here.length === 0,
    selected,
    change,
  };
}
/** Row to open so that an element is seen. */
function holder(list: Branch[], id: string): string | undefined {
  return list.find((b): boolean => b.items.some((e): boolean => e.id === id))?.key;
}
