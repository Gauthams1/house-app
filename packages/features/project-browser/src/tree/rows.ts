import { elementIcon } from '@house/editor-state';
import type { Element } from '@house/editor-state';
import type { IconName } from '@house/ui';
import type { Branch } from './branches';
import { rowMeta, rowName } from './naming';
import type { Naming } from './naming';
import { matches } from './search';
/** One visible line of the tree. All values are plain, so an unchanged row is not drawn again. */
export interface TreeRow {
  rowKey: string;
  depth: 1 | 2;
  name: string;
  meta: string;
  title?: string;
  icon?: IconName;
  /** Only on rows with contents. */
  open?: boolean;
  /** Row that holds this one. */
  parent?: string;
  /** Element to select, and its floor. Groups have none. */
  element?: string;
  floor?: string;
  /** Found by the search; the other rows are the rooms around a find. */
  hit: boolean;
  position: number;
  size: number;
}
export interface TreeView {
  naming: Naming;
  words: string[];
  /** Rows opened by hand; during a search, rows that differ from what the search opens. */
  turned: ReadonlySet<string>;
}
interface Part {
  branch: Branch;
  shown: Element[];
  open: boolean;
  /** The room is a find; its shown contents are. */
  roomHit: boolean;
  hits: boolean;
}
function target(
  e: Element,
  naming: Naming,
): Pick<TreeRow, 'element' | 'floor' | 'title'> {
  return {
    element: e.id,
    floor: e.levelId ?? naming.floor,
    title: `${e.name} · ${e.id}`,
  };
}
function leafRow(e: Element, at: number, part: Part, naming: Naming): TreeRow {
  const { key } = part.branch;
  return {
    rowKey: `${key}/${e.id}`,
    depth: 2,
    name: rowName(e, naming),
    meta: rowMeta(e, naming),
    icon: elementIcon(e),
    parent: key,
    ...target(e, naming),
    hit: part.hits,
    position: at + 1,
    size: part.shown.length,
  };
}
function branchRow(part: Part, at: number, size: number, naming: Naming): TreeRow {
  const { key, name, room, items } = part.branch;
  return {
    rowKey: key,
    depth: 1,
    name,
    meta: room ? naming.areaOf(room) : String(items.length),
    ...(room ? target(room, naming) : {}),
    ...(items.length ? { open: part.open } : {}),
    hit: part.roomHit,
    position: at + 1,
    size,
  };
}
/** What a search leaves of a branch: its finds, or all of it when only the room was found. */
function searched(branch: Branch, { words, naming, turned }: TreeView): Part[] {
  const found = (e: Element): boolean => matches(e, words, naming);
  const hits = branch.items.filter(found);
  const roomHit = !!branch.room && found(branch.room);
  if (!hits.length && !roomHit) return [];
  return [
    {
      branch,
      shown: hits.length ? hits : branch.items,
      open: hits.length > 0 !== turned.has(branch.key),
      roomHit,
      hits: hits.length > 0,
    },
  ];
}
function whole(branch: Branch, { turned }: TreeView): Part {
  return {
    branch,
    shown: branch.items,
    open: turned.has(branch.key),
    roomHit: false,
    hits: false,
  };
}
export function treeRows(branches: Branch[], view: TreeView): TreeRow[] {
  const parts = view.words.length
    ? branches.flatMap((branch): Part[] => searched(branch, view))
    : branches.map((branch): Part => whole(branch, view));
  return parts.flatMap((part, at): TreeRow[] => [
    branchRow(part, at, parts.length, view.naming),
    ...(part.open ? part.shown : []).map((e, i): TreeRow =>
      leafRow(e, i, part, view.naming),
    ),
  ]);
}
