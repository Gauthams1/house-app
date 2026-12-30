import type { RenderSettings } from '@house/project-model';
import { environmentLight } from './environment-light';
import { watchContext } from './context-feedback';
import type {
  CameraShot,
  SceneActions,
  SceneContext,
  SpatialViewState,
} from './scene-types';
import { createScene, runScene } from './scene-runtime';
import { bindPointer, pointerMode } from './pointer-controller';
import { updateScene } from './update-scene';
import {
  cameraShot,
  fitScene,
  followFloor,
  moveAlong,
  restoreShot,
  stepCamera,
} from './camera-shot';
import { disposeObject } from './dispose';
import { clearSurfaceTextures, onSurface } from './surfaces/surface-textures';
import { requestRedraw } from './redraw';
import { releaseModels } from './model-cache';
import { RenderPipeline } from './render-pipeline';
import { applyRenderSettings, currentRenderSettings } from './render-settings';
import { updateSurfaceAppearance } from './surfaces/surface-appearance';
import { captureRender } from './render-capture';
import { followsFloor } from './view-rules';
export interface MountedScene {
  /** Brings the picture in line with the project, the view and the selection. */
  update: (state: SpatialViewState) => void;
  settings: (value: RenderSettings) => void;
  /** Frames the view again. */
  fit: () => void;
  /** The canvas has another place, because something beside it came or went. */
  moved: () => void;
  step: (by: { right?: number; up?: number; nearer?: number }) => void;
  shot: () => CameraShot | undefined;
  capture: () => Promise<Blob>;
  dispose: () => void;
}
export interface SceneStart {
  state: () => SpatialViewState;
  settings: RenderSettings;
  /** Camera of an earlier visit. */
  shot?: CameraShot | undefined;
}
interface Running {
  ctx: SceneContext;
  pipeline: RenderPipeline;
  start: SceneStart;
  actions: SceneActions;
}
export function mountScene(
  canvas: HTMLCanvasElement,
  start: SceneStart,
  actions: SceneActions,
): MountedScene {
  const ctx = createScene(canvas);
  const running = { ctx, pipeline: new RenderPipeline(ctx), start, actions };
  try {
    return open(running, canvas);
  } catch (error) {
    close(running);
    throw error;
  }
}
function open(running: Running, canvas: HTMLCanvasElement): MountedScene {
  const handle = handleOf(running);
  handle.settings(running.start.settings);
  handle.update(running.start.state());
  const stop = listen(running, canvas);
  const dispose = (): void => {
    close(running, stop);
  };
  return { ...handle, dispose };
}
function handleOf(running: Running): Omit<MountedScene, 'dispose'> {
  const { ctx, pipeline, start } = running;
  return {
    update: updater(running),
    settings: (value): void => {
      applyRenderSettings(ctx, value);
      pipeline.recolour();
    },
    fit: (): void => {
      frame(ctx, start.state());
    },
    moved: (): void => {
      moveAlong(ctx);
    },
    step: (by): void => {
      stepCamera(ctx, by);
    },
    shot: () => cameraShot(ctx),
    capture: () =>
      captureRender(ctx, (plain): void => {
        pipeline.render(plain);
      }),
  };
}
function listen(
  { ctx, pipeline, start, actions }: Running,
  canvas: HTMLCanvasElement,
): (() => void)[] {
  const point = (id: string): void => {
    pipeline.highlight.point(id);
  };
  const stopDrawing = runScene(ctx, pipeline);
  const lost = (): void => {
    stopDrawing();
    actions.lost();
  };
  return [
    environmentLight(ctx),
    stopDrawing,
    onSurface((): void => {
      requestRedraw(ctx.model);
    }),
    watchContext(canvas, lost),
    bindPointer({ ctx, state: start.state, actions, point }),
  ];
}
/**
 * Frees everything the graphics card holds, without waiting for the garbage collector. The
 * context goes first: it takes its buffers and textures along, also those of a context
 * that the browser gave back after a loss.
 */
function close({ ctx, pipeline }: Running, stop: (() => void)[] = []): void {
  ctx.generation += 1;
  if (!ctx.renderer.getContext().isContextLost()) ctx.renderer.forceContextLoss();
  for (const end of stop) end();
  ctx.controls.dispose();
  pipeline.dispose();
  disposeObject(ctx.scene);
  clearSurfaceTextures();
  releaseModels();
  ctx.renderer.dispose();
}
function updater({ ctx, pipeline, start, actions }: Running): MountedScene['update'] {
  let last: SpatialViewState | undefined;
  return (state): void => {
    const before = last;
    last = state;
    if (reshaped(before, state)) {
      updateScene(ctx, state, actions);
      updateSurfaceAppearance(ctx, currentRenderSettings(ctx.scene));
    }
    pointerMode(ctx, state.mode);
    pipeline.highlight.select(state.selected);
    if (before?.dark !== state.dark) pipeline.recolour();
    if (before) followView(ctx, state);
    else openView(ctx, state, start.shot);
  };
}
const shapes = ['elements', 'building', 'textureRepeat', 'buildingView'] as const;
/** Selection, theme and mode change nothing about the shapes in the scene. */
function reshaped(before: SpatialViewState | undefined, now: SpatialViewState): boolean {
  if (!before || shapes.some((part) => before[part] !== now[part])) return true;
  return followsFloor(now) && before.activeLevel !== now.activeLevel;
}
/** A camera that somebody placed on an earlier visit comes back. */
function openView(
  ctx: SceneContext,
  state: SpatialViewState,
  shot: CameraShot | undefined,
): void {
  if (!shot || shot.framed || shot.view !== viewOf(state)) {
    frame(ctx, state);
    return;
  }
  restoreShot(ctx, shot);
  followFloor(ctx, floorHeight(state));
}
function followView(ctx: SceneContext, state: SpatialViewState): void {
  if (ctx.shot?.view === viewOf(state)) followFloor(ctx, floorHeight(state));
  else frame(ctx, state);
}
function frame(ctx: SceneContext, state: SpatialViewState): void {
  fitScene(ctx, viewOf(state), floorHeight(state));
}
function viewOf(state: SpatialViewState): CameraShot['view'] {
  return state.buildingView ?? 'exterior';
}
/** Height of the floor the view looks at; 0 when it shows the whole house. */
function floorHeight(state: SpatialViewState): number {
  if (!followsFloor(state)) return 0;
  const level = state.building?.levels.find((l) => l.id === state.activeLevel);
  return level?.elevation ?? 0;
}
