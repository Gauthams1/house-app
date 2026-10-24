import { Input, NativeSelect } from '@house/ui';
import type { ReactElement } from 'react';
export interface CatalogFilter {
  query: string;
  group: string;
}
interface Props {
  label: string;
  filter: CatalogFilter;
  groups: string[];
  change: (filter: CatalogFilter) => void;
}
export function CatalogFilters({ label, filter, groups, change }: Props): ReactElement {
  return (
    <div className="developer-filters">
      <label>
        Search {label}
        <Input
          type="search"
          value={filter.query}
          placeholder="Search by name, ID or keyword"
          onChange={(e): void => {
            change({ ...filter, query: e.target.value });
          }}
        />
      </label>
      <label>
        Category
        <NativeSelect
          value={filter.group}
          onChange={(e): void => {
            change({ ...filter, group: e.target.value });
          }}
        >
          <option value="all">All categories</option>
          {groups.map((group) => (
            <option key={group} value={group}>
              {group}
            </option>
          ))}
        </NativeSelect>
      </label>
    </div>
  );
}
