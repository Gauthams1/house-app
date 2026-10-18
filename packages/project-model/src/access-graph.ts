import type { ModelElement } from './element-schema';
import { doorInterval } from './opening-intervals';
import { circulationNeighbors } from './circulation-neighbors';
function neighbors(id: string, all: ModelElement[]): string[] {
  return all.flatMap((door): string[] => {
    const opening = door.opening;
    if (!opening || door.kind !== 'door') return [];
    const destination = all.find((room): boolean => room.id === opening.destinationId);
    if (destination && !doorInterval(door, destination, all)) return [];
    if (opening.roomId === id) return [opening.destinationId ?? 'outside'];
    return opening.destinationId === id ? [opening.roomId] : [];
  });
}
export function hasOutsideRoute(roomId: string, all: ModelElement[]): boolean {
  const queue = [roomId];
  const seen = new Set<string>();
  while (queue.length) {
    const id = queue.pop() ?? '';
    if (seen.has(id)) continue;
    if (id === 'outside') return true;
    seen.add(id);
    queue.push(...neighbors(id, all), ...circulationNeighbors(id, all));
  }
  return false;
}
