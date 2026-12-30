import type { Element } from '@house/editor-state';
/** What a row needs to know about the rest of the house to name its element. */
export interface Naming {
  /** Name of any element of the house, by ID. */
  nameOf: (id: string) => string | undefined;
  /** Name of a floor, by ID. */
  floorOf: (id: string) => string;
  /** Area of a room as text. */
  areaOf: (room: Element) => string;
  /** The floor that is shown. */
  floor: string;
}
const capital = (word: string): string => word.charAt(0).toUpperCase() + word.slice(1);
/** A door is named by where it leads; everything else has its own name. */
export function rowName(e: Element, { nameOf }: Naming): string {
  if (e.kind !== 'door' || !e.opening) return e.name;
  const { destinationId } = e.opening;
  if (!destinationId) return 'Door to outside';
  const room = nameOf(destinationId);
  return room ? `Door to ${room}` : e.name;
}
/** Beside the name: area of a room, wall of a window, start of an arriving stair, or a short ID. */
export function rowMeta(e: Element, naming: Naming): string {
  if (e.kind === 'room') return naming.areaOf(e);
  if (e.kind === 'window' && e.opening) return capital(e.opening.wall);
  if (e.circulation?.to === naming.floor)
    return `from ${naming.floorOf(e.circulation.from)}`;
  return e.id.length < 8 ? e.id : '';
}
