import { useState, useSyncExternalStore } from 'react';
import { useShortcuts, useWorkspace } from '@house/editor-react';
import type { BuildingView, CameraShot } from '@house/scene';
import { activeProjectId, subscribeProjects } from '../projects/project-library';
export interface NamedView {
  id: BuildingView;
  name: string;
}
/** In the order of the keys 1 to 8. */
export const namedViews: NamedView[] = [
  { id: 'exterior', name: 'Exterior' },
  { id: 'cutaway', name: 'Cutaway' },
  { id: 'interior', name: 'Floor interior' },
  { id: 'section', name: 'North–south section' },
  { id: 'site', name: 'Site and landscape' },
  { id: 'stacked', name: 'Whole house' },
  { id: 'active', name: 'Current floor' },
  { id: 'roof', name: 'Roof and solar' },
];
export function viewName(view: BuildingView): string {
  return namedViews.find(({ id }) => id === view)?.name ?? '';
}
/** Where somebody left the 3D view of a project. */
interface Visit {
  view: BuildingView;
  shot?: CameraShot | undefined;
}
const visits = new Map<string, Visit>();
/** The view and the camera last used in this project, until the app closes. */
export function lastVisit(project: string): Visit {
  return visits.get(project) ?? { view: 'exterior' };
}
export function rememberVisit(project: string, visit: Partial<Visit>): void {
  visits.set(project, { ...lastVisit(project), ...visit });
}
interface ViewChoice {
  project: string;
  view: BuildingView;
  /** Without a plot there is no site to look at. */
  plot: boolean;
  choose: (view: BuildingView) => void;
}
/** The view of the open project. It stays chosen until the app closes. */
export function useViewChoice(): ViewChoice {
  const project = useSyncExternalStore(subscribeProjects, activeProjectId);
  const plot = useWorkspace().building !== undefined;
  const [chosen, setChosen] = useState(() => lastVisit(project).view);
  return {
    project,
    plot,
    view: chosen === 'site' && !plot ? 'exterior' : chosen,
    choose: (view): void => {
      if (view === 'site' && !plot) return;
      rememberVisit(project, { view, shot: undefined });
      setChosen(view);
    },
  };
}
/** Keys 1 to 8 choose a view, F frames it again. */
export function useViewKeys(choose: (view: BuildingView) => void, fit: () => void): void {
  const digits = namedViews.map(({ id }, index): [string, () => void] => [
    String(index + 1),
    (): void => {
      choose(id);
    },
  ]);
  useShortcuts(true, { ...Object.fromEntries(digits), f: fit });
}
const STEP = 1.15;
/** Plus comes nearer, minus goes back. */
export function useZoomKeys(zoom: (nearer: number) => void): void {
  const nearer = (): void => {
    zoom(STEP);
  };
  useShortcuts(true, {
    '+': nearer,
    '=': nearer,
    '-': (): void => {
      zoom(1 / STEP);
    },
  });
}
