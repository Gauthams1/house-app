import type { ModelElement } from '../element-schema';
import type { ProjectFile } from '../project-file';
import { defaultBuilding } from '../building/building-schema';
export function component(
  id: string,
  type:
    | 'roof'
    | 'solar'
    | 'slab'
    | 'light'
    | 'boundary'
    | 'gate'
    | 'balcony'
    | 'railing' = 'roof',
): ModelElement {
  return {
    id,
    name: id,
    kind: 'component',
    levelId: 'G',
    x: 3,
    y: 3,
    width: 2,
    depth: 2,
    height: 0.2,
    rotation: 0,
    material: 'plaster',
    architecture: { type, offset: 0, anchor: 'building' },
  };
}
export function fixture(): ProjectFile {
  return {
    version: 1,
    name: 'Relationships',
    building: defaultBuilding(),
    elements: [component('host'), { ...component('child', 'solar'), x: 4, y: 4 }],
  };
}
