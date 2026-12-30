import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { Group, PerspectiveCamera, Scene } from 'three';
import type { Element } from '@house/editor-state';
import {
  cancelDrag,
  movesElements,
  pointerDown,
  pointerMove,
  pointerUp,
} from './drag-session';
import type { PointerSession } from './drag-session';
import type { SceneContext, SpatialViewState } from './scene-types';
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
const chair: Element = {
  ...room,
  id: 'F1',
  name: 'Chair',
  kind: 'furniture',
  x: 2,
  y: 2,
  width: 0.6,
  depth: 0.6,
  height: 0.9,
  roomId: 'R1',
};
const actions = { select: vi.fn(), commit: vi.fn(), status: vi.fn() };
beforeEach(() => {
  vi.stubGlobal('window', {});
});
afterEach(() => {
  vi.unstubAllGlobals();
  vi.resetAllMocks();
});
/** A room with a chair in the middle, seen from ten metres above. */
function session(change: Partial<SpatialViewState> = {}): PointerSession {
  const state: SpatialViewState = {
    elements: [room, chair],
    selected: '',
    revision: 7,
    readOnly: false,
    mode: 'orbit',
    dark: false,
    textureRepeat: 1,
    ...change,
  };
  const camera = new PerspectiveCamera(45);
  camera.position.set(2, 10, 2.001);
  camera.lookAt(2, 0, 2);
  camera.updateMatrixWorld();
  const domElement = {
    getBoundingClientRect: (): object => ({ left: 0, top: 0, width: 800, height: 800 }),
    setPointerCapture: vi.fn(),
    releasePointerCapture: vi.fn(),
    hasPointerCapture: (): boolean => true,
  };
  const ctx = {
    camera,
    controls: { enabled: true },
    model: new Group(),
    scene: new Scene(),
    renderer: { domElement },
    generation: 0,
  } as unknown as SceneContext;
  updateScene(ctx, state, { furniture: vi.fn() });
  ctx.model.updateMatrixWorld(true);
  return { ctx, state: () => state, actions, point: vi.fn() };
}
const CHAIR = 400;
const NOTHING = 720;
function at(clientX: number, keys: Partial<PointerEvent> = {}): PointerEvent {
  return { button: 0, pointerId: 1, clientX, clientY: 400, ...keys } as PointerEvent;
}
function drag(s: PointerSession, keys: Partial<PointerEvent> = {}, from = CHAIR): void {
  pointerDown(s, at(from, keys));
  for (const by of [20, 60, 97]) pointerMove(s, at(from + by, keys));
}
it('selects what you click, and lets go when you click on nothing', () => {
  const s = session();
  for (const place of [CHAIR, NOTHING]) {
    pointerDown(s, at(place));
    pointerMove(s, at(place + 2));
    pointerUp(s, at(place + 2));
  }
  expect(actions.select.mock.calls).toEqual([['F1'], ['']]);
  expect(actions.commit).not.toHaveBeenCalled();
});
it('leaves a drag in Orbit to the camera', () => {
  const s = session();
  drag(s);
  expect(s.ctx.controls.enabled).toBe(true);
  pointerUp(s, at(500));
  expect(actions.select).not.toHaveBeenCalled();
  expect(actions.commit).not.toHaveBeenCalled();
});
it.each([
  ['in Move', { mode: 'move' as const }, {}],
  ['in Orbit with the command key', {}, { metaKey: true }],
])('moves an element once per drag %s', (_, change, keys) => {
  const s = session(change);
  drag(s, keys);
  expect(s.ctx.controls.enabled).toBe(false);
  expect(s.ctx.model.getObjectByName('F1')?.position.x).toBeCloseTo(2.9);
  pointerUp(s, at(497, keys));
  expect(actions.commit).toHaveBeenCalledOnce();
  const [revision, moved] = actions.commit.mock.calls[0] as [number, Element];
  expect([revision, moved.id, moved.x, moved.y]).toEqual([7, 'F1', 2.9, 2]);
  expect(actions.select.mock.calls).toEqual([['F1']]);
  expect(s.ctx.controls.enabled).toBe(true);
});
it('puts an element back when the drag is cancelled', () => {
  const s = session({ mode: 'move' });
  drag(s);
  expect(cancelDrag(s)).toBe(true);
  expect(s.ctx.model.getObjectByName('F1')?.position.x).toBe(2);
  pointerUp(s, at(497));
  expect(actions.commit).not.toHaveBeenCalled();
  expect(actions.status).toHaveBeenLastCalledWith('');
  expect(cancelDrag(s)).toBe(false);
});
it('says so when an element does not fit where you drop it', () => {
  const s = session({ mode: 'move', elements: [{ ...chair, x: 99, roomId: undefined }] });
  s.ctx.camera.position.x = 99;
  s.ctx.camera.updateMatrixWorld();
  pointerDown(s, at(CHAIR));
  pointerMove(s, at(CHAIR + 200));
  pointerUp(s, at(CHAIR + 200));
  expect(actions.commit).not.toHaveBeenCalled();
  expect(actions.status).toHaveBeenLastCalledWith(
    "It doesn't fit there, so it went back.",
  );
  expect(s.ctx.model.getObjectByName('F1')?.position.x).toBe(99);
});
it('moves nothing in a project that you may only read', () => {
  const s = session({ mode: 'move', readOnly: true });
  expect(movesElements(s, at(CHAIR, { metaKey: true }))).toBe(false);
  drag(s, { metaKey: true });
  pointerUp(s, at(497));
  expect(actions.commit).not.toHaveBeenCalled();
});
it('pans, and moves nothing, when a drag in Move starts on nothing', () => {
  const s = session({ mode: 'move' });
  drag(s, {}, NOTHING);
  expect(s.ctx.controls.enabled).toBe(true);
  pointerUp(s, at(790));
  expect(actions.select).not.toHaveBeenCalled();
});
it('moves an element of another floor, which opens when it is selected', () => {
  const s = session({ mode: 'move', activeLevel: 'L1' });
  const before = s.state();
  let state = before;
  s.state = (): SpatialViewState => state;
  // The workspace opens the floor of what is selected. That is a new revision.
  actions.select.mockImplementation(() => {
    state = { ...before, activeLevel: 'G', revision: before.revision + 1 };
  });
  drag(s);
  pointerUp(s, at(497));
  expect(actions.commit).toHaveBeenCalledExactlyOnceWith(
    before.revision + 1,
    expect.objectContaining({ id: 'F1', x: 2.9 }),
  );
});
it('puts an element back when the project changed during the drag', () => {
  const s = session({ mode: 'move' });
  let state = s.state();
  s.state = (): SpatialViewState => state;
  drag(s);
  state = { ...state, elements: [room, { ...chair, x: 1 }], revision: 8 };
  pointerUp(s, at(497));
  expect(actions.commit).not.toHaveBeenCalled();
  expect(s.ctx.model.getObjectByName('F1')?.position.x).toBe(1);
});
