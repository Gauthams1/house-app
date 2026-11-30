import { lazy, Suspense, useState } from 'react';
import type { ReactElement } from 'react';
const Workspace = lazy(async () => ({
  default: (await import('./DesignWorkspace')).DesignWorkspace,
}));
interface Props {
  hidden: boolean;
  openSettings: () => void;
}
export function WorkspaceRoute({ hidden, openSettings }: Props): ReactElement | null {
  const [visited, setVisited] = useState(!hidden);
  if (!hidden && !visited) setVisited(true);
  if (hidden && !visited) return null;
  return (
    <Suspense fallback={<p role="status">Loading workspace…</p>}>
      <Workspace hidden={hidden} openSettings={openSettings} />
    </Suspense>
  );
}
