import { useState } from 'react';
import type { ReactElement } from 'react';
import { Button, EmptyState } from '@house/ui';
import { CatalogFilters } from '../shared/CatalogFilters';
import { componentCatalog, componentGroups } from './catalog';
import { ComponentDetail } from './ComponentDetail';
export default function ComponentsPage(): ReactElement {
  const [filter, setFilter] = useState({ query: '', group: 'all' });
  const [selected, select] = useState('button');
  const visible = componentCatalog.filter(
    (c) =>
      (filter.group === 'all' || c.group === filter.group) &&
      `${c.title} ${c.description} ${c.exports.join(' ')}`
        .toLowerCase()
        .includes(filter.query.trim().toLowerCase()),
  );
  const entry = visible.find((c) => c.id === selected) ?? visible[0];
  return (
    <>
      <CatalogFilters
        label="components"
        filter={filter}
        groups={componentGroups}
        change={setFilter}
      />
      <p role="status">
        {visible.length} of {componentCatalog.length} component families · @house/ui
      </p>
      <div className="developer-browser">
        <nav className="developer-list" aria-label="Component results">
          {visible.map((c) => (
            <Button
              key={c.id}
              variant="ghost"
              type="button"
              aria-current={entry?.id === c.id ? 'true' : undefined}
              onClick={(): void => {
                select(c.id);
              }}
            >
              <strong>{c.title}</strong>
              <small>
                {c.group} · {c.exports.length} exports
              </small>
            </Button>
          ))}
        </nav>
        {entry ? (
          <ComponentDetail key={entry.id} entry={entry} />
        ) : (
          <EmptyState>No components match. Try another search or category.</EmptyState>
        )}
      </div>
    </>
  );
}
