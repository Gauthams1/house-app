import { Input, NativeSelect } from '@house/ui';
import type { ReactElement } from 'react';
interface Props {
  query: string;
  mode: string;
  setQuery: (value: string) => void;
  setMode: (value: string) => void;
}
export function CatalogFilters({ query, mode, setQuery, setMode }: Props): ReactElement {
  return (
    <div className="mcp-filterbar">
      <label>
        Search all tools
        <Input
          type="search"
          value={query}
          onChange={(e): void => {
            setQuery(e.target.value);
          }}
          placeholder="Try levels, house_add_level, materials…"
        />
      </label>
      <label>
        Capability
        <NativeSelect
          value={mode}
          onChange={(e): void => {
            setMode(e.target.value);
          }}
        >
          <option value="all">All capabilities</option>
          <option value="read">Read / preview</option>
          <option value="write">Write</option>
          <option value="control">Proposal control</option>
        </NativeSelect>
      </label>
    </div>
  );
}
