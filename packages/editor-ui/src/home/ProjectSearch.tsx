import { Icon, Input } from '@house/ui';
import type { ReactElement } from 'react';
export function ProjectSearch({
  query,
  count,
  change,
}: {
  query: string;
  count: number;
  change: (query: string) => void;
}): ReactElement {
  return (
    <div className="project-library-heading">
      <div>
        <h2>Recent projects</h2>
        <p role="status">
          {count} {count === 1 ? 'project' : 'projects'} on this device
        </p>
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
