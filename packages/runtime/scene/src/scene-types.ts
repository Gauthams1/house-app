import type { Building } from '@house/project-model';
import type { Group, Scene, PerspectiveCamera, WebGLRenderer } from 'three';
import type { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import type { Element } from '@house/editor-state';
export type BuildingView =
  | 'exterior'
  | 'cutaway'
  | 'interior'
  | 'section'
  | 'site'
  | 'stacked'
  | 'active'
  | 'roof';
/**
 * Where the camera stands, and which part of its picture the canvas shows. Sizes are CSS
 * pixels: `lens` is the size the picture was set for, `cut` the corner of the canvas in it.
 */
export interface CameraShot {
  view: BuildingView;
  /** Height of the floor the view looks at. */
  floor: number;
  /** Nobody has moved the camera since the view was framed. */
  framed: boolean;
  position: [number, number, number];
  target: [number, number, number];
  lens: [number, number];
  cut: [number, number];
  canvas: { left: number; top: number; width: number; height: number };
  window: [number, number];
}
export interface SceneContext {
  renderer: WebGLRenderer;
  scene: Scene;
  camera: PerspectiveCamera;
  controls: OrbitControls;
  model: Group;
  generation: number;
  shot?: CameraShot | undefined;
}
export interface SpatialViewState {
  /** The whole project. Views hide what they leave out; nothing is built again. */
  elements: Element[];
  selected: string;
  revision: number;
  readOnly: boolean;
  mode: 'move' | 'orbit';
  dark: boolean;
  textureRepeat: number;
  building?: Building | undefined;
  activeLevel?: string;
  buildingView?: BuildingView;
}
export interface SceneActions {
  /** An element, or '' for a click on nothing. */
  select: (id: string) => void;
  commit: (revision: number, element: Element) => void;
  /** What a drag is doing; '' when it is over. */
  status: (message: string) => void;
  /** Models still loading, and names of those that show their measured stand-in. */
  furniture: (loading: number, missing: string[]) => void;
  /** The graphics context is gone. The picture has to be started again. */
  lost: () => void;
}
