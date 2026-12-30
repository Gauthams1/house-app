import { defaultBuilding, referenceVilla } from '@house/project-model';
import type { Element } from '@house/editor-state';
import type { BuildingView, SpatialViewState } from '../scene-types';
/** The reference villa, as a view of it gets it. */
export function villaState(
  buildingView: BuildingView,
  activeLevel = 'G',
): SpatialViewState {
  const { elements, building } = referenceVilla('Villa');
  return {
    building,
    elements,
    selected: '',
    revision: 0,
    readOnly: false,
    mode: 'orbit',
    dark: false,
    textureRepeat: 1,
    activeLevel,
    buildingView,
  };
}
export function largeBuildingFixture(): SpatialViewState {
  const building = defaultBuilding();
  building.footprint.depth = 16;
  building.levels.push(
    { id: 'B1', name: 'Basement', kind: 'basement', elevation: -3, height: 2.8 },
    { id: 'L1', name: 'Floor 1', kind: 'upper', elevation: 3, height: 2.8 },
    { id: 'L2', name: 'Floor 2', kind: 'upper', elevation: 6, height: 2.8 },
  );
  const rooms = Array.from({ length: 100 }, (_, n): Element => ({
    id: `R${String(n)}`,
    name: 'Room',
    kind: 'room',
    x: 2 + (n % 5) * 3,
    y: 2 + (Math.floor(n / 5) % 5) * 3,
    width: 2.8,
    depth: 2.8,
    rotation: 0,
    material: 'stone',
    levelId: building.levels[Math.floor(n / 25)]?.id ?? 'G',
  }));
  const furniture = Array.from({ length: 900 }, (_, n): Element =>
    furnitureFixture(rooms[n % 100], n),
  );
  const elements = [...rooms, ...furniture];
  return {
    building,
    elements,
    selected: '',
    revision: 0,
    readOnly: false,
    mode: 'move',
    dark: false,
    textureRepeat: 1,
    activeLevel: 'G',
    buildingView: 'stacked',
  };
}
function furnitureFixture(room: Element | undefined, index: number): Element {
  if (!room) throw new Error('Missing room');
  return {
    id: `F${String(index)}`,
    name: 'Measured chair',
    kind: 'furniture',
    x: room.x + 1,
    y: room.y + 1,
    width: 0.4,
    depth: 0.4,
    rotation: 0,
    material: 'stone',
    levelId: room.levelId,
    roomId: room.id,
  };
}
