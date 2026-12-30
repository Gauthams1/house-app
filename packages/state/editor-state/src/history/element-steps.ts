import { kindName } from '@house/project-model';
import type { Element } from '../workspace-data';
import { describe, elementFields, metres, who } from './element-words';
import type { ElementField, NameOf } from './element-words';
type Change = readonly [before: Element, after: Element];
const same = (a: Element, b: Element): boolean =>
  a === b || JSON.stringify(a) === JSON.stringify(b);
const plurals: Record<string, string> = {
  Room: 'rooms',
  Door: 'doors',
  Window: 'windows',
  Stair: 'stairs',
  Ramp: 'ramps',
  Planting: 'plants',
  Vehicle: 'vehicles',
  Furniture: 'pieces of furniture',
};
/** What happened to the elements between two states. Empty when they are the same. */
export function elementsStep(
  before: Element[],
  after: Element[],
  nameOf: NameOf,
): string {
  const [had, has] = [byId(before), byId(after)];
  const added = after.filter((e) => !had.has(e.id));
  const gone = before.filter((e) => !has.has(e.id));
  if (added.length && gone.length) return 'Elements replaced';
  if (added.length) return addedStep(added, nameOf);
  if (gone.length) return `${counted(owners(gone))} deleted`;
  const changes = after.flatMap((e): Change[] => {
    const old = had.get(e.id);
    return old && !same(old, e) ? [[old, e]] : [];
  });
  return changes.length ? changedStep(changes, nameOf) : '';
}
function byId(elements: Element[]): Map<string, Element> {
  return new Map(elements.map((e) => [e.id, e]));
}
/** What an element hangs on: the room or wall of a door, what a lamp is attached to. */
function hostsOf(e: Element): (string | undefined)[] {
  return [e.opening?.roomId, e.opening?.hostWallId, e.attachment?.hostId];
}
/** Leaves out what comes and goes with another element of the list. */
function owners(elements: Element[]): Element[] {
  const ids = new Set(elements.map((e) => e.id));
  const walls = new Set(elements.flatMap((e) => Object.values(e.wallBindings ?? {})));
  const main = elements.filter(
    (e) => !walls.has(e.id) && !hostsOf(e).some((id) => id && ids.has(id)),
  );
  return main.length ? main : elements;
}
function counted(elements: Element[]): string {
  const [first] = elements;
  if (elements.length === 1 && first) return first.name;
  const kinds = new Set(elements.map(kindName));
  const [kind = ''] = kinds;
  const word = kinds.size === 1 ? plurals[kind] : undefined;
  return `${String(elements.length)} ${word ?? 'elements'}`;
}
function addedStep(added: Element[], nameOf: NameOf): string {
  const main = owners(added);
  const [first] = main;
  if (main.length === 1 && first?.opening)
    return `${kindName(first)} added to ${nameOf(first.opening.roomId)}`;
  return `${counted(main)} added`;
}
const differs =
  ([before, after]: Change) =>
  ({ read }: ElementField): boolean =>
    read(before) !== read(after);
const onlyMoved = (change: Change): boolean =>
  elementFields.filter(differs(change)).every((field) => field.place);
/** What moved along with the room or the thing it belongs to is not named. */
function ownChanges(changes: Change[]): Change[] {
  const ids = new Set(changes.map(([, e]) => e.id));
  const walls = new Set(changes.flatMap(([, e]) => Object.values(e.wallBindings ?? {})));
  const follows = (change: Change): boolean => {
    const [, e] = change;
    if (walls.has(e.id)) return true;
    const hosts = [...hostsOf(e), ...(onlyMoved(change) ? [e.roomId] : [])];
    return hosts.some((id) => id && ids.has(id));
  };
  const own = changes.filter((change) => !follows(change));
  return own.length ? own : changes;
}
function changedStep(changes: Change[], nameOf: NameOf): string {
  const own = ownChanges(changes);
  const [first] = own;
  if (own.length === 1 && first) return changeOf(first, nameOf);
  const what = counted(own.map(([, e]) => e));
  return `${what} ${own.every(onlyMoved) ? 'moved' : 'changed'}`;
}
function changeOf(change: Change, nameOf: NameOf): string {
  const [before, after] = change;
  const fields = elementFields.filter(differs(change));
  const [first] = fields;
  if (!first) return `${after.name} changed`;
  if (first.word === 'name') return `${who(before)} renamed ${after.name}`;
  if (first.word === 'width' && before.depth !== after.depth)
    return `${who(after)} size ${size(before)} → ${size(after)}`;
  return newPlace(change, fields, nameOf) || describe(first, change, nameOf);
}
/** Another room, another place, a quarter turn: what people see as one movement. */
function newPlace(change: Change, fields: ElementField[], nameOf: NameOf): string {
  const [, after] = change;
  const word = fields[0]?.word;
  if (word === 'room') return `${who(after)} moved to ${nameOf(roomOf(after))}`;
  if (word === 'rotation' && quarterTurn(change)) return `${after.name} rotated 90°`;
  // A door keeps its number: the drawing and its panel show the same one.
  const moved = !after.opening && fields.every((field) => field.place);
  return moved ? `${after.name} moved` : '';
}
const roomOf = (e: Element): string => e.opening?.roomId ?? '';
const size = (e: Element): string => `${metres(e.width)} × ${metres(e.depth)}`;
const quarterTurn = ([before, after]: Change): boolean =>
  (((after.rotation - before.rotation) % 360) + 360) % 360 === 90;
