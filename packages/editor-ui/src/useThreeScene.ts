import { usePreferences } from '@house/editor-react';
import { applyRenderSettings } from './three/render-settings';
import { captureRender } from './three/render-capture';
import { useEffect, useRef } from 'react';
import type { RefObject } from 'react';
import type { SpatialViewState, SceneActions } from './three/scene-types';
import { updateScene } from './three/update-scene';
import { fitScene } from './three/fit-scene';
import { useSceneMount } from './useSceneMount';
export function useThreeScene(
  canvas: RefObject<HTMLCanvasElement | null>,
  state: SpatialViewState,
  actions: SceneActions,
): { error: string; fit: () => void; capture: () => Promise<Blob> } {
  const render = usePreferences().render;
  const latestRender = useRef(render),
    latest = useRef(state);
  const { mounted, error } = useSceneMount(canvas, latest, actions, latestRender);
  useEffect((): void => {
    latestRender.current = render;
    if (mounted.current) applyRenderSettings(mounted.current.ctx, render);
  }, [render, mounted]);
  useEffect((): void => {
    latest.current = state;
    if (mounted.current) {
      updateScene(mounted.current.ctx, state, actions);
      applyRenderSettings(mounted.current.ctx, latestRender.current);
    }
  }, [state, actions, mounted]);
  useEffect((): void => {
    if (mounted.current) fitScene(mounted.current.ctx, state.buildingView);
  }, [state.buildingView, mounted]);
  return {
    error,
    capture: (): Promise<Blob> => captureRender(mounted.current?.ctx),
    fit: (): void => {
      if (mounted.current) fitScene(mounted.current.ctx, latest.current.buildingView);
    },
  };
}
