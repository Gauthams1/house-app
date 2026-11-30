import type { Group } from 'three';
import type { Element } from '@house/editor-state';
import { elementGroup } from './mesh-tools';
import { builtinBed } from './builtin-bed';
import { builtinCabinet } from './builtin-cabinet';
export function builtinFurniture(e: Element): Group {
  const group = elementGroup(e);
  if (e.assetId === 'BUILTIN-BED') builtinBed(group, e);
  else builtinCabinet(group, e);
  return group;
}
