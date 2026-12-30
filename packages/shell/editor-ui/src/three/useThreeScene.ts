import { useEffect, useMemo, useRef, useState } from 'react';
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
import type { Fault } from './ThreeMessage';
import { lastVisit, rememberVisit } from './views';
export interface ThreeScene {
  /** There is a picture to frame and to save. */
  running: boolean;
  fault: Fault | undefined;
  /** Starts again after a fault. */
  retry: () => void;
  fit: () => void;
  /** Something beside the picture came or went, and the picture has another place. */
  moved: () => void;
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
): Pick<ThreeScene, 'fit' | 'moved' | 'zoom' | 'live' | 'capture'> {
  const [controls] = useState(() => ({
    fit: (): void => {
      scene.current?.fit();
    },
    moved: (): void => {
      scene.current?.moved();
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
type Step = Parameters<MountedScene['step']>[0];
const TURN = Math.PI / 24;
const steps: Record<string, Step> = {
  ArrowLeft: { right: -TURN },
  ArrowRight: { right: TURN },
  ArrowUp: { up: TURN },
  ArrowDown: { up: -TURN },
};
/** A canvas for the 3D picture. With the focus on it, the arrow keys turn the house. */
function pictureCanvas(step: (by: Step) => void): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.tabIndex = 0;
  canvas.setAttribute('role', 'application');
  canvas.setAttribute(
    'aria-label',
    '3D picture of the house. Arrow keys turn it, plus and minus zoom.',
  );
  canvas.addEventListener('keydown', (event) => {
    const by = steps[event.key];
    if (!by || event.metaKey || event.ctrlKey || event.altKey) return;
    event.preventDefault();
    step(by);
  });
  return canvas;
}
/** As many lost contexts within a minute mean that there is no memory for this view. */
const LOSSES = 3;
const MINUTE = 60_000;
interface Faults {
  fault: Fault | undefined;
  /** Counts the starts. Another number means another start. */
  attempt: number;
  retry: () => void;
  /** The graphics card took the picture away. */
  lost: () => void;
  /** The picture couldn't start. */
  fail: () => void;
}
/** Starts the picture again after a loss, and says why when that doesn't help. */
function useFaults(): Faults {
  const [attempt, setAttempt] = useState(0);
  const [fault, setFault] = useState<Fault>();
  const losses = useRef<number[]>([]);
  const actions = useMemo(() => {
    const retry = (): void => {
      setFault(undefined);
      setAttempt((count) => count + 1);
    };
    return {
      retry,
      lost: (): void => {
        const now = Date.now();
        const recent = [...losses.current.filter((at) => now - at < MINUTE), now];
        const again = recent.length < LOSSES;
        losses.current = again ? recent : [];
        if (again) retry();
        else setFault('memory');
      },
      fail: (): void => {
        setFault(webglAvailable() ? 'other' : 'webgl');
      },
    };
  }, []);
  return { attempt, fault, ...actions };
}
function webglAvailable(): boolean {
  const context = document.createElement('canvas').getContext('webgl2');
  context?.getExtension('WEBGL_lose_context')?.loseContext();
  return context !== null;
}
