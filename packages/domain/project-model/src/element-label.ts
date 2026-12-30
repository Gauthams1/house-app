import type { ModelElement } from './element-schema';
/** A door is named by where it leads; everything else by its own name. */
export function elementLabel(
  e: ModelElement,
  nameOf: (id: string) => string | undefined,
): string {
  if (e.kind !== 'door' || !e.opening) return e.name;
  const { destinationId } = e.opening;
  if (!destinationId) return 'Door to outside';
  const room = nameOf(destinationId);
  return room ? `Door to ${room}` : e.name;
}
