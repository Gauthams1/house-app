import { builtinFurniture } from './builtin-furniture';
import { architectureMesh } from './architecture-mesh';
import { carMesh } from './car-mesh';
import { proxyOnly } from '../proxy-kind';
import { windowMesh } from './window-mesh';
import { doorMesh } from './door-mesh';
import type { Group } from 'three';
import type { Element } from '@house/editor-state';
import { box, elementGroup } from './mesh-tools';
export function objectMesh(element: Element, selected: boolean): Group {
  if (['component', 'void'].includes(element.kind))
    return architectureMesh(element, selected);
  if (element.assetId?.startsWith('BUILTIN-')) return builtinFurniture(element);
  if (element.assetId === 'VEH-CAR') return carMesh(element, selected);
  if (element.kind === 'window') return windowMesh(element, selected);
  if (element.kind === 'door') return doorMesh(element, selected);
  const group = elementGroup(element);
  if (proxyOnly(element)) return group;
  addPlaceholder(group, element, selected);
  return group;
}
function addPlaceholder(group: Group, element: Element, selected: boolean): void {
  const height = element.height ?? 0.8;
  const position: [number, number, number] = [0, height / 2, 0];
  group.add(
    box([element.width, height, element.depth], position, selected ? 0x8baa84 : 0xc7b999),
  );
}
