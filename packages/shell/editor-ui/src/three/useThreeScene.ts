import { useEffect, useRef, useState } from 'react';
import type { RefObject } from 'react';
import { usePreferences } from '@house/editor-react';
import type { RenderSettings } from '@house/project-model';
import { mountScene } from '@house/scene';
import type {
  MountedScene,
  SceneActions,
  SceneStart,
  SpatialViewState,
} from '@house/scene';
import { pictureCanvas } from './picture-canvas';
import type { Fault } from './ThreeMessage';
import { lastVisit, rememberVisit } from './three-session';
import { useFaults } from './useFaults';
export interface ThreeScene {
  /** There is a picture to frame and to save. */
  running: boolean;
  fault: Fault | undefined;
  /** Starts again after a fault. */
  retry: () => void;
  fit: () => void;
  /** More than 1 comes nearer. */
  zoom: (nearer: number) => void;
  /** Shows render settings without keeping them. */
  live: (value: RenderSettings) => void;
  capture: () => Promise<Blob>;
}
interface Input {
  /** Where the picture goes. */
  host: RefObject<HTMLDivElement | null>;
  project: string;
  state: SpatialViewState;
  actions: Omit<SceneActions, 'lost'>;
}
/** Runs the picture of the project, on a new canvas for every start. */
export function useThreeScene({ host, project, state, actions }: Input): ThreeScene {
  const scene = useRef<MountedScene | undefined>(undefined);
  const latest = useLatest(scene, state);
  const { fault, attempt, retry, lost, fail } = useFaults();
  const empty = state.elements.length === 0;
  useEffect(() => {
    if (empty) return;
    const canvas = pictureCanvas((by) => scene.current?.step(by));
    let active = true;
    const start = (): void => {
      if (!active) return;
      host.current?.append(canvas);
      const { shot } = lastVisit(project);
      const { settings } = latest.current;
      const from: SceneStart = { state: () => latest.current.state, settings, shot };
      try {
        scene.current = mountScene(canvas, from, { ...actions, lost });
      } catch {
        fail();
      }
    };
    // Later in this turn: React may take the first run back at once.
    queueMicrotask(start);
    return (): void => {
      active = false;
      if (scene.current) rememberVisit(project, { shot: scene.current.shot() });
      scene.current?.dispose();
      scene.current = undefined;
      canvas.remove();
    };
  }, [host, project, empty, actions, latest, lost, fail, attempt]);
  return { ...useControls(scene), running: !empty && fault === undefined, fault, retry };
}
/** Passes changes on to the running scene, and keeps them for the next start. */
function useLatest(
  scene: RefObject<MountedScene | undefined>,
  state: SpatialViewState,
): RefObject<{ state: SpatialViewState; settings: RenderSettings }> {
  const { render: settings } = usePreferences();
  const latest = useRef({ state, settings });
  useEffect((): void => {
    latest.current.settings = settings;
    scene.current?.settings(settings);
  }, [scene, settings]);
  useEffect((): void => {
    latest.current.state = state;
    scene.current?.update(state);
  }, [scene, state]);
  return latest;
}
function useControls(
  scene: RefObject<MountedScene | undefined>,
): Pick<ThreeScene, 'fit' | 'zoom' | 'live' | 'capture'> {
  const [controls] = useState(() => ({
    fit: (): void => {
      scene.current?.fit();
    },
    zoom: (nearer: number): void => {
      scene.current?.step({ nearer });
    },
    live: (value: RenderSettings): void => {
      scene.current?.settings(value);
    },
    capture: (): Promise<Blob> =>
      scene.current?.capture() ?? Promise.reject(new Error('3D is not ready.')),
  }));
  return controls;
}
