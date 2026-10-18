import { projectFileSchema } from './project-file';
import type { ProjectFile } from './project-file';
import type { ModelElement } from './element-schema';
import { villaRooms } from './villa/rooms';
import { villaComponents } from './villa/components';
import { villaSite } from './villa/site';
import { villaOpenings } from './villa/openings';
import { villaInteriors } from './villa/interiors';
export function referenceVilla(name: string): ProjectFile {
  const rooms = villaRooms();
  return projectFileSchema.parse({
    version: 1,
    name,
    building: {
      plot: {
        width: 28,
        depth: 1011.7141056 / 28,
        front: 0,
        rear: 0,
        left: 0,
        right: 0,
        north: 0,
      },
      footprint: { x: 3, y: 8, width: 16, depth: 15.5, rotation: 0 },
      levels: [
        { id: 'B1', name: 'Basement', kind: 'basement', elevation: -3.3, height: 3.05 },
        { id: 'G', name: 'Ground', kind: 'ground', elevation: 0, height: 3.2 },
        { id: 'L1', name: 'First', kind: 'upper', elevation: 3.45, height: 3.05 },
      ],
    },
    elements: [
      ...rooms,
      ...villaOpenings(rooms),
      ...villaComponents(),
      ...villaSite(),
      ...connections(),
      ...villaInteriors(rooms),
    ],
  });
}
function connections(): ModelElement[] {
  return [
    {
      id: 'ST-BG',
      name: 'Basement to Ground',
      kind: 'stair',
      levelId: 'B1',
      x: 15.5,
      y: 17.7,
      width: 1.25,
      depth: 4.3,
      rotation: 0,
      material: 'stone',
      circulation: { from: 'B1', to: 'G', landing: 1.2 },
    },
    {
      id: 'ST-GF',
      name: 'Ground to First',
      kind: 'stair',
      levelId: 'G',
      x: 15.5,
      y: 17.7,
      width: 1.25,
      depth: 4.3,
      rotation: 0,
      material: 'stone',
      circulation: { from: 'G', to: 'L1', landing: 1.2 },
    },
    {
      id: 'RAMP',
      name: 'Basement vehicle ramp (concept)',
      kind: 'ramp',
      levelId: 'G',
      x: 22.5,
      y: 1,
      width: 3.4,
      depth: 26.4,
      rotation: 0,
      material: 'stone',
      circulation: { from: 'G', to: 'B1', landing: 1.5 },
    },
  ];
}
