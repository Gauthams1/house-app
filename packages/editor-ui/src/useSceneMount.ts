import { useEffect, useRef, useState } from 'react';
import type { RefObject } from 'react';
import type { RenderSettings } from '@house/project-model';
import type { SpatialViewState, SceneActions } from './three/scene-types';
import { mountScene } from './three/mounted-scene';
import type { MountedScene } from './three/mounted-scene';
import { applyRenderSettings } from './three/render-settings';
export function useSceneMount(
  canvas: RefObject<HTMLCanvasElement | null>,
  latest: RefObject<SpatialViewState>,
  actions: SceneActions,
  render: RefObject<RenderSettings>,
): { mounted: RefObject<MountedScene | undefined>; error: string } {
  const mounted = useRef<MountedScene | undefined>(undefined);
  const [error, setError] = useState('');
  useEffect((): (() => void) => {
    let active = true;
    const element = canvas.current;
    const snapshot = (): SpatialViewState => latest.current;
    if (element)
      void Promise.resolve()
        .then(() => mountScene(element, snapshot, actions))
        .then((scene): void => {
          if (!active) {
            scene.dispose();
            return;
          }
          applyRenderSettings(scene.ctx, render.current);
          mounted.current = scene;
        })
        .catch((cause: unknown): void => {
          if (active)
            setError(
              '3D unavailable: ' +
                (cause instanceof Error ? cause.message : 'Unknown renderer error'),
            );
        });
    return (): void => {
      active = false;
      mounted.current?.dispose();
      mounted.current = undefined;
    };
  }, [canvas, actions, latest, render]);
  return { mounted, error };
}
