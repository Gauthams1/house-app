import { useMemo } from 'react';
import { useSelector } from 'react-redux';
import { sortedFloors } from '@house/editor-react';
import type { Floor } from '@house/editor-react';
import type { Element, RootState } from '@house/editor-state';
import { houseFootprint, modelSize } from '@house/plan-view';
import type { ModelSize } from './stack-metrics';
type Building = RootState['workspace']['building'];
export interface FloorModel {
  /** From the lowest floor to the highest. A house without floors has one. */
  floors: Floor[];
  current: string;
  building: Building;
  /** Everything but furniture, which is too small to read here. */
  elements: Element[];
  /** Floors with rooms. The others are only an outline. */
  drawn: Set<string>;
  /** Ground the house covers, in metres. */
  house: { width: number; depth: number };
  /** The model with its floors on top of each other, in metres. */
  size: ModelSize;
}
const only: Floor = {
  id: 'G',
  name: 'Ground floor',
  kind: 'ground',
  elevation: 0,
  height: 2.8,
};
const withoutFurniture = ({ workspace }: RootState): Element[] =>
  workspace.elements.filter((e) => e.kind !== 'furniture');
const sameItems = (a: Element[], b: Element[]): boolean =>
  a.length === b.length && a.every((e, i) => e === b[i]);
/** The floors as a drawing. It stays the same object until a wall, a room or a floor changes. */
export function useFloorModel(): FloorModel {
  const elements = useSelector(withoutFurniture, sameItems);
  const building = useSelector((s: RootState): Building => s.workspace.building);
  const current = useSelector((s: RootState): string => s.workspace.activeLevel);
  return useMemo(
    () => ({
      ...measured(elements, building),
      current: building ? current : only.id,
      building,
      elements,
    }),
    [elements, building, current],
  );
}
function measured(
  elements: Element[],
  building: Building,
): Pick<FloorModel, 'floors' | 'drawn' | 'house' | 'size'> {
  const floors = building ? sortedFloors(building) : [only];
  const rooms = elements.filter((e) => e.kind === 'room');
  const drawn = new Set(rooms.map((e) => e.levelId ?? only.id));
  const box = houseFootprint(elements);
  const house = rooms.length
    ? { width: box.right - box.x, depth: box.bottom - box.y }
    : (building?.footprint ?? { width: 12, depth: 9 });
  const size = rooms.length
    ? modelSize(elements, building, { gap: 0 })
    : outlineSize(house, floors.length);
  return { floors, drawn, house, size };
}
function outlineSize({ width, depth }: FloorModel['house'], floors: number): ModelSize {
  const across = (width + depth) * Math.cos(Math.PI / 6);
  return { width: across + 0.6, height: (width + depth) / 2 + 0.6 + 1.6 * floors };
}
