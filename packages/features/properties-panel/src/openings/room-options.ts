import type { Element } from '@house/editor-state';
import type { PickOption } from '@house/ui';
/** The rooms on the floor of an element. Rooms with the same name also show their ID. */
export function roomOptions(elements: Element[], e: Element): PickOption[] {
  const floor = e.levelId ?? 'G';
  const rooms = elements.filter(
    (r): boolean => r.kind === 'room' && (r.levelId ?? 'G') === floor,
  );
  const namesakes = (name: string): number => rooms.filter((r) => r.name === name).length;
  return rooms.map((r) => ({
    value: r.id,
    label: r.name,
    ...(namesakes(r.name) > 1 ? { note: r.id } : {}),
  }));
}
