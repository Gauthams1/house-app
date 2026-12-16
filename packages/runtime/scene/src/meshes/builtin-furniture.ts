import type { Group } from 'three';
import type { Element } from '@house/editor-state';
import { elementGroup } from './mesh-tools';
import { builtinBed } from './builtin-bed';
import { builtinCabinet } from './builtin-cabinet';
import { FurnitureParts } from './furniture-parts';

export function builtinFurniture(e: Element): Group {
  const group = elementGroup(e);
  const parts = new FurnitureParts();
  if (e.assetId === 'BUILTIN-BED') builtinBed(parts, e);
  else builtinCabinet(parts, e);
  parts.build(group);
  if (e.assetId === 'BUILTIN-CABINET' && e.depth > e.width)
    for (const child of group.children) child.rotation.y = Math.PI / 2;
  return group;
}
