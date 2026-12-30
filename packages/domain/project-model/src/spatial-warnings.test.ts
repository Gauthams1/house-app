import { expect, it } from 'vitest';
import type { ModelElement } from './element-schema';
import { spatialWarnings } from './spatial-warnings';
const base = { y: 0, width: 4, depth: 4, rotation: 0, material: 'stone' };
const kitchen: ModelElement = { ...base, id: 'R1', name: 'Kitchen', kind: 'room', x: 0 };
const bath: ModelElement = { ...base, id: 'R2', name: 'Bath', kind: 'room', x: 3 };

it('says for each warning which element it is about', () => {
  const sofa: ModelElement = { ...base, id: 'F1', name: 'Sofa', kind: 'furniture', x: 9 };
  const loose: ModelElement = { ...base, id: 'D1', name: 'Door', kind: 'door', x: 0 };
  expect(spatialWarnings([kitchen, bath, sofa, loose])).toEqual([
    { id: 'R1', message: 'No doorway: add access on a room wall.' },
    { id: 'R2', message: 'No doorway: add access on a room wall.' },
    { id: 'R1', message: 'Overlaps Bath.' },
    { id: 'F1', message: 'Footprint extends outside a room.' },
    { id: 'D1', message: 'Attach this doorway to a room wall.' },
  ]);
});
