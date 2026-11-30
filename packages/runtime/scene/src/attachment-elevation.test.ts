import { expect, it } from 'vitest';
import { Group } from 'three';
import { defaultBuilding } from '@house/project-model';
import { applyBuildingView } from './building-view';
import type { SpatialViewState } from './scene-types';
it('renders evaluated attachment offsets above the active floor without modifying the model', () => {
  const e = {
    id: 'lamp',
    name: 'Lamp',
    kind: 'furniture' as const,
    x: 3,
    y: 3,
    width: 1,
    depth: 1,
    rotation: 0,
    material: 'metal',
    levelId: 'G',
    elevationOffset: 1.25,
  };
  const state: SpatialViewState = {
    elements: [e],
    selected: '',
    revision: 0,
    readOnly: false,
    mode: 'move',
    dark: false,
    textureRepeat: 1,
    building: defaultBuilding(),
    activeLevel: 'G',
    buildingView: 'stacked',
  };
  const group = new Group();
  applyBuildingView(group, e, state);
  expect(group.position.y).toBe(1.25);
  expect(e.elevationOffset).toBe(1.25);
});
