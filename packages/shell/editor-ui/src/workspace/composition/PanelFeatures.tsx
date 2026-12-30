import type { ReactElement } from 'react';
import { ModelPanel } from '@house/project-browser';
import { usePanelLinks } from './usePanelLinks';
/** The Model panel with its way to Build. */
export function ModelFeature(): ReactElement {
  const { addRoom } = usePanelLinks();
  return <ModelPanel addRoom={addRoom} />;
}
