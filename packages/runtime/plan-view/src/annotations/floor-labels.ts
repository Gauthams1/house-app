import type { Box } from '@house/project-model';
import type { Element, Preferences } from '@house/editor-state';
import { areaLabel } from '@house/editor-react';
import { overlaps } from '../geometry/clear-floor';
import { planBounds } from '../plan-bounds';
import { toScreen } from '../plan-camera';
import type { PlanView } from '../plan-camera';
import { labelBox, roomLabel } from './room-label';
import type { RoomLabel } from './room-label';
/** One floor on screen, as far as its names need it. */
export interface NamedPlan {
  elements: Element[];
  view: PlanView;
  preferences: Preferences;
}
export interface FloorLabels {
  rooms: RoomLabel[];
  key: KeyEntry[];
}
/** A room that only shows its mark, explained under the house. */
export interface KeyEntry extends Box {
  id: string;
  text: string;
}
const known = new WeakMap<PlanView, NamedPlan & { labels: FloorLabels }>();
/** The names of a floor, each on clear floor and clear of the others. */
export function floorLabels(plan: NamedPlan): FloorLabels {
  const last = known.get(plan.view);
  if (last?.elements === plan.elements && last.preferences === plan.preferences)
    return last.labels;
  const taken: Box[] = [];
  const rooms = plan.elements.flatMap((e): RoomLabel[] => {
    if (e.kind !== 'room') return [];
    const label = roomLabel(e, areaOf(e, plan.preferences), { ...plan, avoid: taken });
    if (label) taken.push(labelBox(label));
    return label ? [label] : [];
  });
  const key = keyFor(rooms, plan);
  // A mark that no key explains says nothing. Far out, only the names that fit stay.
  const labels = { rooms: key.length ? rooms : rooms.filter((l) => !l.mark), key };
  known.set(plan.view, { ...plan, labels });
  return labels;
}
/** The same names, moved or left out where they would touch one of these boxes. */
export function labelsClearOf(plan: NamedPlan, boxes: Box[]): FloorLabels {
  const { rooms, key } = floorLabels(plan);
  const taken = [...boxes];
  const clear = rooms.flatMap((label): RoomLabel[] => {
    const hit = taken.some((box) => overlaps(box, labelBox(label)));
    const moved = hit ? moveLabel(label, plan, taken) : label;
    if (moved) taken.push(labelBox(moved));
    return moved ? [moved] : [];
  });
  return { rooms: clear, key };
}
/** A name that finds no other place is left out, so the key does not grow and shrink. */
function moveLabel(
  label: RoomLabel,
  { elements, view }: NamedPlan,
  avoid: Box[],
): RoomLabel | undefined {
  const room = elements.find((e): boolean => e.id === label.id);
  const moved = room && roomLabel(room, label.area ?? '', { elements, view, avoid });
  return moved?.mark === label.mark ? moved : undefined;
}
function areaOf(room: Element, preferences: Preferences): string {
  return areaLabel(room.width * room.depth, preferences);
}
/** Far out, a key for all the marks would be larger than the house. */
const MOST_KEYS = 8;
/** A longer key leaves out the areas. */
const SHORT_KEY = 4;
export const ROW = 17;
/** Sets entries side by side under the house, in rows as wide as the house. */
function keyFor(
  labels: RoomLabel[],
  { elements, view, preferences }: NamedPlan,
): KeyEntry[] {
  const marks = labels.filter((l): boolean => l.mark).map((l): string => l.id);
  if (!marks.length || marks.length > MOST_KEYS) return [];
  const { minX, minY, width, depth } = planBounds(elements);
  const corner = toScreen(view, { x: minX, y: minY + depth });
  const right = toScreen(view, { x: minX + width, y: minY }).x;
  let [x, y] = [corner.x, corner.y + 26];
  return elements.flatMap((e): KeyEntry[] => {
    if (!marks.includes(e.id)) return [];
    const area = marks.length > SHORT_KEY ? '' : `  ${areaOf(e, preferences)}`;
    const text = `${e.name}${area}`;
    const length = (e.id.length + text.length) * 6.2 + 24;
    if (x > corner.x && x + length > right) [x, y] = [corner.x, y + ROW];
    const entry = {
      id: e.id,
      text,
      x,
      y: y - 12.5,
      right: x + length - 8,
      bottom: y + 4.5,
    };
    x += length;
    return [entry];
  });
}
