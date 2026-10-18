import { Checkbox } from '@house/ui';
import { Input } from '@house/ui';
import { catalogSummary } from '../catalog/catalog-summary';
import type { ReactElement } from 'react';
import { AssetCategory } from './AssetCategory';
interface Props {
  query: string;
  category: string;
  ready: boolean;
  setQuery: (value: string) => void;
  setCategory: (value: string) => void;
  setReady: (value: boolean) => void;
}
export function AssetFilters({
  query,
  category,
  ready,
  setQuery,
  setCategory,
  setReady,
}: Props): ReactElement {
  return (
    <div className="library-heading">
      <div>
        <h2>Project library</h2>
        <small>
          {catalogSummary.total} catalog entries · {catalogSummary.textures} textures ·{' '}
          {catalogSummary.models} models
        </small>
      </div>
      <label>
        Search assets
        <Input
          type="search"
          value={query}
          onChange={(event): void => {
            setQuery(event.target.value);
          }}
          placeholder="Furniture, timber, ID…"
        />
      </label>
      <AssetCategory category={category} setCategory={setCategory} />
      <label>
        <Checkbox
          checked={ready}
          onCheckedChange={(event): void => {
            setReady(event);
          }}
        />{' '}
        Local ready only
      </label>
    </div>
  );
}
