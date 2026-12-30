import { useState, useSyncExternalStore } from 'react';
import { useWorkspace } from '@house/editor-react';
import type { BuildingView } from '@house/scene';
import { activeProjectId, subscribeProjects } from '../projects/project-library';
import { lastVisit, rememberVisit } from './three-session';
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
