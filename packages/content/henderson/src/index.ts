import { projectFileSchema } from '@house/project-model';
import type { ProjectFile } from '@house/project-model';
import { hendersonComponents, hendersonSite } from './components';
import { hendersonOpenings } from './openings';
import { hendersonPlanting } from './planting';
import { hendersonRooms, hendersonStairs } from './layout';

/** Henderson Residence: a concept desert house, illustrative dimensions only. */
export function hendersonResidence(name: string): ProjectFile {
  const rooms = hendersonRooms();
  return projectFileSchema.parse({
    version: 1,
    name,
    building: {
      plot: { width: 52, depth: 30, front: 0, rear: 1.5, left: 0, right: 0, north: 0 },
      footprint: { x: 11, y: 16.46, width: 29.26, depth: 9.75, rotation: 0 },
      site: { ground: 'desert', timeOfDay: 'golden', haze: 0.25 },
      levels: [
        { id: 'G', name: 'Ground floor', kind: 'ground', elevation: 0, height: 3.54 },
        { id: 'L1', name: 'Upper level', kind: 'upper', elevation: 3.92, height: 3.5 },
      ],
    },
    elements: [
      ...rooms,
      ...hendersonOpenings(rooms),
      ...hendersonComponents(),
      ...hendersonSite(),
      ...hendersonStairs(),
      ...hendersonPlanting(),
    ],
  });
}
