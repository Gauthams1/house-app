import { Button, Icon } from '@house/ui';
import type { ReactElement } from 'react';
export function ProjectEmpty({
  query,
  clear,
}: {
  query: string;
  clear: () => void;
}): ReactElement {
  return (
    <div className="project-empty">
      <Icon name={query ? 'search' : 'project'} />
      <h3>{query ? 'No matching projects' : 'Your next house starts here'}</h3>
      <p>
        {query
          ? `No project names match “${query}”. Try another name.`
          : 'Create a new project above, open a House file, or restore a project from Trash.'}
      </p>
      {query && (
        <Button type="button" onClick={clear}>
          Clear search
        </Button>
      )}
    </div>
  );
}
