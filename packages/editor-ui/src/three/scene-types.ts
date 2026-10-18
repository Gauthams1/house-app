import type { Building } from '@house/project-model';
import type { BuildingView } from '../BuildingViewControls';
import type { Group, Scene, PerspectiveCamera, WebGLRenderer } from 'three';
import type { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import type { Element } from '@house/editor-state';
export interface SceneContext {
  renderer: WebGLRenderer;
  scene: Scene;
  camera: PerspectiveCamera;
  controls: OrbitControls;
  model: Group;
  generation: number;
}
export interface SpatialViewState {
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
  allElements?: Element[];
}
export interface SceneActions {
  select: (id: string) => void;
  commit: (revision: number, element: Element) => void;
  status: (message: string) => void;
}
