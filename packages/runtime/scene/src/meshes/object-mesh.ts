import { builtinFurniture } from './builtin-furniture';
import { architectureMesh } from './architecture-mesh';
import { carMesh } from './car-mesh';
import { proxyOnly } from '../proxy-kind';
import { windowMesh } from './window-mesh';
import { doorMesh } from './door-mesh';
import type { Group } from 'three';
import type { Element, ElementKind } from '@house/editor-state';
import { box, elementGroup } from './mesh-tools';
type MeshBuilder = (element: Element, selected: boolean) => Group;

function assetOverride(fallback: MeshBuilder): MeshBuilder {
  return (element, selected): Group => {
    if (element.assetId?.startsWith('BUILTIN-')) return builtinFurniture(element);
    if (element.assetId === 'VEH-CAR') return carMesh(element, selected);
    return fallback(element, selected);
  };
}

function placeholderMesh(element: Element, selected: boolean): Group {
  const group = elementGroup(element);
  if (proxyOnly(element)) return group;
  addPlaceholder(group, element, selected);
  return group;
}

const meshByKind: Record<ElementKind, MeshBuilder> = {
  component: architectureMesh,
  void: architectureMesh,
  window: assetOverride(windowMesh),
  door: assetOverride(doorMesh),
  room: assetOverride(placeholderMesh),
  furniture: assetOverride(placeholderMesh),
  stair: assetOverride(placeholderMesh),
  ramp: assetOverride(placeholderMesh),
};

export function objectMesh(element: Element, selected: boolean): Group {
  return meshByKind[element.kind](element, selected);
}
function addPlaceholder(group: Group, element: Element, selected: boolean): void {
  const height = element.height ?? 0.8;
  const position: [number, number, number] = [0, height / 2, 0];
  group.add(
    box([element.width, height, element.depth], position, selected ? 0x8baa84 : 0xc7b999),
  );
}
