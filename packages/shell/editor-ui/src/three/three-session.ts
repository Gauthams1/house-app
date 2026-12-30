import type { BuildingView, CameraShot } from '@house/scene';
/** Where somebody left the 3D view of a project. */
export interface Visit {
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
