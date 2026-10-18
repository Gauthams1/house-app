import { EmptyState } from '@house/ui';
import { usePreferences } from '@house/editor-react';
import { useState } from 'react';
import type { ReactElement } from 'react';
import { assetCatalog } from '@house/editor-state';
import type { Element } from '@house/editor-state';
import { AssetFilters } from '../search/AssetFilters';
import { AssetCard } from '../cards/AssetCard';
interface Props {
  selected: Element | undefined;
  onPlaced: (id: string) => void;
}
export function AssetTray({ selected, onPlaced }: Props): ReactElement {
  const preferences = usePreferences();
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('All');
  const [ready, setReady] = useState(false);
  const matches = assetCatalog.filter(
    (asset): boolean =>
      (category === 'All' || asset.category === category) &&
      `${asset.id} ${asset.name}`.toLowerCase().includes(query.toLowerCase()) &&
      (!(ready || !preferences.showUnavailable) ||
        Boolean(
          asset.model || asset.texture || ['vehicle', 'builtin'].includes(asset.kind),
        )),
  );
  matches.sort(
    (a, b): number =>
      Number(preferences.favorites.includes(b.id)) -
      Number(preferences.favorites.includes(a.id)),
  );
  return (
    <section className="asset-library" aria-label="Materials and furniture">
      <AssetFilters
        query={query}
        category={category}
        ready={ready}
        setQuery={setQuery}
        setCategory={setCategory}
        setReady={setReady}
      />
      <div className="asset-grid">
        {matches.map((asset): ReactElement => (
          <AssetCard
            key={asset.id}
            asset={asset}
            selected={selected}
            onPlaced={onPlaced}
          />
        ))}
      </div>
      {!matches.length && (
        <EmptyState>No matching assets. Try another search or category.</EmptyState>
      )}
    </section>
  );
}
