import { expect, it, vi } from 'vitest';
import { Group, Scene } from 'three';
import type { Element } from '@house/editor-state';
import type { SpatialViewState } from './scene-types';
import { updateScene } from './update-scene';
const room: Element = {
  id: 'R1',
  name: 'Room',
  kind: 'room',
  x: 0,
  y: 0,
  width: 4,
  depth: 4,
  rotation: 0,
  material: 'stone',
};
function state(elements: Element[]): SpatialViewState {
  return {
    elements,
    selected: '',
    revision: 0,
    readOnly: false,
    mode: 'move',
    dark: false,
    textureRepeat: 1,
  };
}
const actions = { select: vi.fn(), commit: vi.fn(), status: vi.fn() };
it('reuses unchanged room meshes for camera and unrelated edits', (): void => {
  const ctx = { model: new Group(), scene: new Scene(), generation: 0 };
  const elements = [room, { ...room, id: 'R2', x: 6 }];
  updateScene(ctx, state(elements), actions);
  const retained = ctx.model.getObjectByName('R1');
  updateScene(ctx, { ...state(elements), mode: 'orbit', dark: true }, actions);
  expect(ctx.model.getObjectByName('R1')).toBe(retained);
  updateScene(ctx, state([room, { ...room, id: 'R2', x: 7 }]), actions);
  expect(ctx.model.getObjectByName('R1')).toBe(retained);
  expect(ctx.model.children).toHaveLength(2);
});
it('removes deleted meshes and rebuilds only geometry affected by an opening', (): void => {
  const ctx = { model: new Group(), scene: new Scene(), generation: 0 };
  updateScene(ctx, state([room]), actions);
  const retained = ctx.model.getObjectByName('R1');
  updateScene(ctx, state([{ ...room, width: 5 }]), actions);
  expect(ctx.model.getObjectByName('R1')).not.toBe(retained);
  updateScene(ctx, state([]), actions);
  expect(ctx.model.children).toHaveLength(0);
});

it('a 100-room model retains 99 groups when one room changes', (): void => {
  const ctx = { model: new Group(), scene: new Scene(), generation: 0 };
  const elements = Array.from({ length: 100 }, (_, index): Element => ({
    ...room,
    id: `R${String(index)}`,
    x: (index % 10) * 6,
    y: Math.floor(index / 10) * 6,
  }));
  updateScene(ctx, state(elements), actions);
  const retained = new Set(ctx.model.children);
  updateScene(
    ctx,
    state(elements.map((e, i): Element => (i === 0 ? { ...e, width: 5 } : e))),
    actions,
  );
  expect(ctx.model.children.filter((g): boolean => retained.has(g))).toHaveLength(99);
});
