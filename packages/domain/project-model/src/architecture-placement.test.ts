import { it, expect } from 'vitest';
import { slabVoidDraft } from './architecture-placement';
import { defaultBuilding } from './building/building-schema';
import { validArchitecture } from './architecture-validation';
import type { ModelElement } from './element-schema';
it.each([0, 90, 180, 270])(
  'creates a valid slab void inside a rotated room (%s degrees)',
  (rotation) => {
    const room: ModelElement = {
      id: 'R',
      name: 'Room',
      kind: 'room',
      levelId: 'G',
      x: 10,
      y: 6,
      width: 4,
      depth: 4,
      rotation,
      material: 'stone',
    };
    const opening = slabVoidDraft([room], room);
    expect(validArchitecture(opening, [room, opening], defaultBuilding())).toBe(true);
  },
);
