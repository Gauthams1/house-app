import { Icon, Input } from '@house/ui';
import type { ReactElement } from 'react';
export function ProjectSearch({
  query,
  shown,
  count,
  change,
}: {
  query: string;
  shown: number;
  count: number;
  change: (query: string) => void;
}): ReactElement {
  return (
    <div className="project-library-heading">
      <div>
        <h2>Recent projects</h2>
        <p role="status">{projectCount(query, shown, count)}</p>
      </div>
      <label className="project-search">
        <span className="sr-only">Search projects</span>
        <Icon name="search" />
        <Input
          type="search"
          placeholder="Find a project…"
          value={query}
          onChange={(e): void => {
            change(e.target.value);
          }}
        />
      </label>
    </div>
  );
}
function projectCount(query: string, shown: number, count: number): string {
  const noun = count === 1 ? 'project' : 'projects';
  return query.trim()
    ? `${String(shown)} of ${String(count)} ${noun} match`
    : `${String(count)} ${noun} on this device`;
}
