import { kindName, roomOf } from '@house/editor-state';
import { capital } from '../edit/words';
import type { Element } from '@house/editor-state';
export interface Related {
  element: Element;
  /** How it belongs to the selected element. */
  note: string;
}
type Link = [id: string | undefined, note: string];
/** What an element names itself: its room, its wall, where it leads, what holds it. */
function namedBy(e: Element, room: Element | undefined): Link[] {
  return [
    [e.attachment?.hostId, 'Attached to'],
    [room?.id, e.opening ? 'Room' : 'In'],
    [e.opening?.hostWallId, 'Wall'],
    [e.opening?.destinationId, 'Leads to'],
    ...Object.entries(e.wallBindings ?? {}).map(([side, id]): Link => [
      id,
      `${capital(side)} wall`,
    ]),
  ];
}
/** How another element refers to this one; nothing when it does not. */
function refersTo(id: string, other: Element): string | undefined {
  if (other.attachment?.hostId === id) return 'Attached';
  if (other.opening?.hostWallId === id) return kindName(other);
  const side = Object.entries(other.wallBindings ?? {}).find(([, wall]) => wall === id);
  return side && 'Room';
}
/** Everything that belongs to an element, without the doors and windows of a room. */
export function relatedElements(e: Element, all: Element[]): Related[] {
  const floor = all.filter((other) => (other.levelId ?? 'G') === (e.levelId ?? 'G'));
  const rooms = floor.filter((other) => other.kind === 'room');
  const byId = new Map(all.map((other) => [other.id, other]));
  const named = namedBy(e, e.kind === 'room' ? undefined : roomOf(e, rooms)).flatMap(
    ([id, note]): Related[] => {
      const element = byId.get(id ?? '');
      return element && element.id !== e.id ? [{ element, note }] : [];
    },
  );
  const inside = floor
    .filter((o) => e.kind === 'room' && !o.opening && o.kind !== 'room')
    .filter((o) => roomOf(o, rooms)?.id === e.id)
    .map((element): Related => ({ element, note: kindName(element) }));
  const referring = all.flatMap((element): Related[] => {
    const note = refersTo(e.id, element);
    return note ? [{ element, note }] : [];
  });
  return [...named, ...inside, ...referring].filter(
    ({ element }, at, list) => list.findIndex((r) => r.element.id === element.id) === at,
  );
}
